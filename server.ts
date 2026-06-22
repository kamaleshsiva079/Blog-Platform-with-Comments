import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'blog-platform-secret-key-2026-xyz';

const app = express();
app.use(express.json());

// Path to durable db
const dbPath = path.join(process.cwd(), 'data', 'blog_db.json');

// Helper to ensure database is created and seeded with realistic, stunning placeholder data
function initDatabase() {
  const dbDir = path.dirname(dbPath);
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  if (fs.existsSync(dbPath)) {
    try {
      const data = fs.readFileSync(dbPath, 'utf8');
      JSON.parse(data);
      return;
    } catch (e) {
      console.log("Database file was corrupt or empty, reinitializing.");
    }
  }

  // Seeding realistic starting data
  const adminSalt = bcrypt.genSaltSync(10);
  const adminPasswordHash = bcrypt.hashSync('admin123', adminSalt);
  
  const userSalt = bcrypt.genSaltSync(10);
  const userPasswordHash = bcrypt.hashSync('writer123', userSalt);

  const initialDB = {
    users: [
      {
        id: "usr_admin",
        name: "Devin Miller",
        email: "admin@blog.com",
        passwordHash: adminPasswordHash,
        role: "admin",
        createdAt: new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString(),
        bio: "Senior Content Lead & Site Administrator. Writing about micro-architectures and beautiful typography."
      },
      {
        id: "usr_writer",
        name: "Claire Vance",
        email: "writer@blog.com",
        passwordHash: userPasswordHash,
        role: "user",
        createdAt: new Date(Date.now() - 25 * 24 * 3600 * 1000).toISOString(),
        bio: "Digital minimalist, software designer, and structural editor. Always seeking the simple route."
      }
    ],
    posts: [
      {
        id: "post_1",
        title: "The Subtle Art of Content Design",
        category: "Design",
        content: "Typography, grid alignments, and balanced margins are the invisible pillars that support effective written communication. When reading a blog post, a reader's eyes should comfortably scan your headlines without colliding with arbitrary borders or confusing sidebars. In this post, we explore how reducing visual overhead increases reading comprehension and keeps your readers engaged for longer study sessions.\n\nGood content design isn't about cramming as many layouts as possible, but letting the negative space frame the narrative.",
        imageUrl: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=800&q=80",
        authorId: "usr_admin",
        authorName: "Devin Miller",
        createdAt: new Date(Date.now() - 10 * 24 * 3600 * 1000).toISOString(),
        likes: 42,
        commentsCount: 2
      },
      {
        id: "post_2",
        title: "Building Scalable Full-Stack Environments",
        category: "Technology",
        content: "What does it take to deploy a server-supported client experience that scales without breaking? It starts with a rigorous separation of concerns. Keep your APIs stateless, your tokens short-lived, and structure your local databases defensively. As your system grows in complexity, use asynchronous action tasks and strict validation helpers to keep dirty states far away from your persistent storage layer.\n\nIn this technical deep dive, we walk through clean route controllers and structural models.",
        imageUrl: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80",
        authorId: "usr_writer",
        authorName: "Claire Vance",
        createdAt: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(),
        likes: 129,
        commentsCount: 1
      },
      {
        id: "post_3",
        title: "Living in Mono: My Productivity Shift",
        category: "Lifestyle",
        content: "Moving away from heavy complex editors and endless notifications to a plain-text monospace drafting workflow has completely revolutionized my creative output. By spending three hours a day drafting strictly in raw Markdown within a distraction-free screen, my writing productivity increased by nearly 60%.\n\nThis essay discusses the psychological benefits of removing options from your palette. Sometimes, fewer buttons are exactly what your mind needs to start building ideas.",
        imageUrl: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80",
        authorId: "usr_writer",
        authorName: "Claire Vance",
        createdAt: new Date(Date.now() - 1 * 24 * 3600 * 1000).toISOString(),
        likes: 31,
        commentsCount: 0
      }
    ],
    comments: [
      {
        id: "comm_1",
        postId: "post_1",
        authorId: "usr_writer",
        authorName: "Claire Vance",
        content: "I completely agree with the points you raised on negative space. The lack of sidebar clutter really helps with absorption.",
        createdAt: new Date(Date.now() - 8 * 24 * 3600 * 1000).toISOString()
      },
      {
        id: "comm_2",
        postId: "post_1",
        authorId: "usr_admin",
        authorName: "Devin Miller",
        content: "Thank you, Claire! Appreciate the feedback. I am working on a follow-up detailing optimal line lengths next week.",
        createdAt: new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString()
      },
      {
        id: "comm_3",
        postId: "post_2",
        authorId: "usr_admin",
        authorName: "Devin Miller",
        content: "An excellent companion writeup is needed on DB transaction isolation types. That is always where full-stack apps get bottlenecks.",
        createdAt: new Date(Date.now() - 4 * 24 * 3600 * 1000).toISOString()
      }
    ],
    activityLogs: [
      {
        id: "act_1",
        userId: "usr_admin",
        userName: "Devin Miller",
        type: "user_registered",
        details: "Admin account registered at startup.",
        createdAt: new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString()
      },
      {
        id: "act_2",
        userId: "usr_writer",
        userName: "Claire Vance",
        type: "user_registered",
        details: "Writer account registered.",
        createdAt: new Date(Date.now() - 25 * 24 * 3600 * 1000).toISOString()
      },
      {
        id: "act_3",
        userId: "usr_admin",
        userName: "Devin Miller",
        type: "post_created",
        details: "Published article: 'The Subtle Art of Content Design'",
        createdAt: new Date(Date.now() - 10 * 24 * 3600 * 1000).toISOString()
      },
      {
        id: "act_4",
        userId: "usr_writer",
        userName: "Claire Vance",
        type: "post_created",
        details: "Published article: 'Building Scalable Full-Stack Environments'",
        createdAt: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString()
      }
    ]
  };

  fs.writeFileSync(dbPath, JSON.stringify(initialDB, null, 2), 'utf8');
}

// Read database from disk
function readDB() {
  try {
    const data = fs.readFileSync(dbPath, 'utf8');
    return JSON.parse(data);
  } catch (e) {
    initDatabase();
    return JSON.parse(fs.readFileSync(dbPath, 'utf8'));
  }
}

// Write database to disk
function writeDB(db: any) {
  fs.writeFileSync(dbPath, JSON.stringify(db, null, 2), 'utf8');
}

// Ensure database folders are pre-populated
initDatabase();

// --- Authentication Middleware ---
const authenticateToken = (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access denied. Token missing.' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    req.user = decoded;
    next();
  } catch (error) {
    res.status(403).json({ error: 'Invalid or expired token.' });
  }
};

const optionalAuthenticateToken = (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    req.user = null;
    return next();
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    req.user = decoded;
  } catch (error) {
    req.user = null; // invalid token is treated as unauthenticated gracefully
  }
  next();
};

const requireAdmin = (req: any, res: any, next: any) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Access denied. Administrative privilege required.' });
  }
  next();
};

// --- AUTH API ROUTES ---

// POST /api/auth/register
app.post('/api/auth/register', (req, res) => {
  const { name, email, password, confirmPassword, role } = req.body;

  if (!name || !email || !password || !confirmPassword) {
    return res.status(400).json({ error: 'Please submit all required parameters.' });
  }

  if (password !== confirmPassword) {
    return res.status(400).json({ error: 'Passwords must match.' });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: 'Invalid email address.' });
  }

  const db = readDB();
  const existingUser = db.users.find((u: any) => u.email.toLowerCase() === email.toLowerCase());
  if (existingUser) {
    return res.status(400).json({ error: 'An account with this email already exists.' });
  }

  const salt = bcrypt.genSaltSync(10);
  const passwordHash = bcrypt.hashSync(password, salt);

  const newUser = {
    id: 'usr_' + Date.now().toString(36),
    name: name.trim(),
    email: email.toLowerCase().trim(),
    passwordHash,
    role: role === 'admin' ? 'admin' : 'user', // regular registration or optional fallback
    createdAt: new Date().toISOString(),
    bio: ''
  };

  db.users.push(newUser);

  // Add activity log
  db.activityLogs.push({
    id: 'act_' + Date.now().toString(36),
    userId: newUser.id,
    userName: newUser.name,
    type: 'user_registered',
    details: `User registered a new profile: ${newUser.name}.`,
    createdAt: new Date().toISOString()
  });

  writeDB(db);

  const token = jwt.sign({ id: newUser.id, name: newUser.name, email: newUser.email, role: newUser.role }, JWT_SECRET, { expiresIn: '7d' });

  const { passwordHash: _, ...userWithoutPassword } = newUser;
  res.status(201).json({ token, user: userWithoutPassword });
});

// POST /api/auth/login
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Please enter both email and password.' });
  }

  const db = readDB();
  const user = db.users.find((u: any) => u.email.toLowerCase() === email.toLowerCase());

  if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
    return res.status(401).json({ error: 'Invalid email address or password matches.' });
  }

  const token = jwt.sign({ id: user.id, name: user.name, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

  const { passwordHash: _, ...userWithoutPassword } = user;
  res.status(200).json({ token, user: userWithoutPassword });
});

// GET /api/auth/me
app.get('/api/auth/me', authenticateToken, (req: any, res) => {
  const db = readDB();
  const user = db.users.find((u: any) => u.id === req.user.id);
  if (!user) {
    return res.status(404).json({ error: 'User does not exist.' });
  }
  const { passwordHash: _, ...userWithoutPassword } = user;
  res.status(200).json(userWithoutPassword);
});

// PUT /api/auth/profile
app.put('/api/auth/profile', authenticateToken, (req: any, res) => {
  const { name, bio } = req.body;
  if (!name || name.trim() === '') {
    return res.status(400).json({ error: 'Name field cannot be left blank.' });
  }

  const db = readDB();
  const userIdx = db.users.findIndex((u: any) => u.id === req.user.id);
  if (userIdx === -1) {
    return res.status(404).json({ error: 'Profile not found.' });
  }

  db.users[userIdx].name = name.trim();
  db.users[userIdx].bio = bio ? bio.trim() : '';

  // Synchronize author names across all their posts
  db.posts.forEach((p: any) => {
    if (p.authorId === req.user.id) {
      p.authorName = name.trim();
    }
  });

  writeDB(db);

  const { passwordHash: _, ...updatedUser } = db.users[userIdx];
  res.status(200).json(updatedUser);
});


// --- BLOG POSTS API ROUTES ---

// GET /api/posts
app.get('/api/posts', (req, res) => {
  const { search, category } = req.query;
  const db = readDB();
  let results = [...db.posts];

  if (category) {
    results = results.filter((p: any) => p.category.toLowerCase() === (category as string).toLowerCase());
  }

  if (search) {
    const searchStr = (search as string).toLowerCase();
    results = results.filter((p: any) => 
      p.title.toLowerCase().includes(searchStr) || 
      p.content.toLowerCase().includes(searchStr) ||
      p.authorName.toLowerCase().includes(searchStr)
    );
  }

  // Sort by createdAt descending
  results.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  res.status(200).json(results);
});

// GET /api/posts/popular
app.get('/api/posts/popular', (req, res) => {
  const db = readDB();
  const results = [...db.posts];
  // Sort by likes + commentsCount to simulate dynamic popularity weight
  results.sort((a, b) => (b.likes + b.commentsCount) - (a.likes + a.commentsCount));
  res.status(200).json(results.slice(0, 4));
});

// GET /api/posts/categories
app.get('/api/posts/categories', (req, res) => {
  const db = readDB();
  const categoriesSet = new Set<string>();
  db.posts.forEach((p: any) => {
    if (p.category) categoriesSet.add(p.category);
  });
  res.status(200).json(Array.from(categoriesSet));
});

// GET /api/posts/:id
app.get('/api/posts/:id', (req, res) => {
  const db = readDB();
  const post = db.posts.find((p: any) => p.id === req.params.id);
  if (!post) {
    return res.status(404).json({ error: 'Post not found.' });
  }
  res.status(200).json(post);
});

// POST /api/posts
app.post('/api/posts', authenticateToken, (req: any, res) => {
  const { title, category, content, imageUrl } = req.body;

  if (!title || !category || !content) {
    return res.status(400).json({ error: 'Please enter a title, category, and contents.' });
  }

  const db = readDB();
  const newPost = {
    id: 'post_' + Date.now().toString(36),
    title: title.trim(),
    category: category.trim(),
    content: content,
    imageUrl: imageUrl && imageUrl.trim() !== '' ? imageUrl.trim() : 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=800&q=80',
    authorId: req.user.id,
    authorName: req.user.name,
    createdAt: new Date().toISOString(),
    likes: 0,
    commentsCount: 0
  };

  db.posts.push(newPost);

  // Add activity log
  db.activityLogs.push({
    id: 'act_' + Date.now().toString(36),
    userId: req.user.id,
    userName: req.user.name,
    type: 'post_created',
    details: `Created article: "${newPost.title}"`,
    createdAt: new Date().toISOString()
  });

  writeDB(db);
  res.status(201).json(newPost);
});

// PUT /api/posts/:id
app.put('/api/posts/:id', authenticateToken, (req: any, res) => {
  const { title, category, content, imageUrl } = req.body;

  if (!title || !category || !content) {
    return res.status(400).json({ error: 'Please enter a title, category, and contents.' });
  }

  const db = readDB();
  const postIdx = db.posts.findIndex((p: any) => p.id === req.params.id);
  if (postIdx === -1) {
    return res.status(404).json({ error: 'Post not found.' });
  }

  const post = db.posts[postIdx];
  // Verify ownership or administrator status
  if (post.authorId !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Permission denied. You do not own this post.' });
  }

  db.posts[postIdx] = {
    ...post,
    title: title.trim(),
    category: category.trim(),
    content: content,
    imageUrl: imageUrl && imageUrl.trim() !== '' ? imageUrl.trim() : post.imageUrl
  };

  writeDB(db);
  res.status(200).json(db.posts[postIdx]);
});

// DELETE /api/posts/:id
app.delete('/api/posts/:id', authenticateToken, (req: any, res) => {
  const db = readDB();
  const post = db.posts.find((p: any) => p.id === req.params.id);
  if (!post) {
    return res.status(404).json({ error: 'Post not found.' });
  }

  // Verify ownership or administrator status
  if (post.authorId !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Permission denied. You are not authorized to delete.' });
  }

  db.posts = db.posts.filter((p: any) => p.id !== req.params.id);
  
  // Clean up associated comments
  db.comments = db.comments.filter((c: any) => c.postId !== req.params.id);

  // Log activity
  db.activityLogs.push({
    id: 'act_' + Date.now().toString(36),
    userId: req.user.id,
    userName: req.user.name,
    type: 'post_deleted',
    details: `Deleted article: "${post.title}"`,
    createdAt: new Date().toISOString()
  });

  writeDB(db);
  res.status(200).json({ message: 'Post successfully deleted' });
});

// POST /api/posts/:id/like
app.post('/api/posts/:id/like', (req, res) => {
  const db = readDB();
  const postIdx = db.posts.findIndex((p: any) => p.id === req.params.id);
  if (postIdx === -1) {
    return res.status(404).json({ error: 'Post not found.' });
  }

  db.posts[postIdx].likes += 1;
  writeDB(db);
  res.status(200).json({ likes: db.posts[postIdx].likes });
});


// --- COMMENTS API ROUTES ---

// GET /api/posts/:id/comments
app.get('/api/posts/:id/comments', (req, res) => {
  const db = readDB();
  const comments = db.comments.filter((c: any) => c.postId === req.params.id);
  // Sort oldest first for message thread conversation style
  comments.sort((a: any, b: any) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  res.status(200).json(comments);
});

// POST /api/posts/:id/comments
app.post('/api/posts/:id/comments', authenticateToken, (req: any, res) => {
  const { content } = req.body;
  if (!content || content.trim() === '') {
    return res.status(400).json({ error: 'Comment body cannot be blank.' });
  }

  const db = readDB();
  const postIdx = db.posts.findIndex((p: any) => p.id === req.params.id);
  if (postIdx === -1) {
    return res.status(404).json({ error: 'Post not found.' });
  }

  const newComment = {
    id: 'comm_' + Date.now().toString(36),
    postId: req.params.id,
    postTitle: db.posts[postIdx].title,
    authorId: req.user.id,
    authorName: req.user.name,
    content: content.trim(),
    createdAt: new Date().toISOString()
  };

  db.comments.push(newComment);
  db.posts[postIdx].commentsCount += 1;

  // Add activity log
  db.activityLogs.push({
    id: 'act_' + Date.now().toString(36),
    userId: req.user.id,
    userName: req.user.name,
    type: 'comment_created',
    details: `Commented on post "${db.posts[postIdx].title}"`,
    createdAt: new Date().toISOString()
  });

  writeDB(db);
  res.status(201).json(newComment);
});

// PUT /api/comments/:id
app.put('/api/comments/:id', authenticateToken, (req: any, res) => {
  const { content } = req.body;
  if (!content || content.trim() === '') {
    return res.status(400).json({ error: 'Comment content cannot be blank.' });
  }

  const db = readDB();
  const commIdx = db.comments.findIndex((c: any) => c.id === req.params.id);
  if (commIdx === -1) {
    return res.status(404).json({ error: 'Comment not found.' });
  }

  const comment = db.comments[commIdx];
  if (comment.authorId !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Unprivileged access. You do not own this comment.' });
  }

  db.comments[commIdx].content = content.trim();

  writeDB(db);
  res.status(200).json(db.comments[commIdx]);
});

// DELETE /api/comments/:id
app.delete('/api/comments/:id', authenticateToken, (req: any, res) => {
  const db = readDB();
  const commIdx = db.comments.findIndex((c: any) => c.id === req.params.id);
  if (commIdx === -1) {
    return res.status(404).json({ error: 'Comment not found.' });
  }

  const comment = db.comments[commIdx];
  if (comment.authorId !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Unprivileged access. You are not authorized to delete.' });
  }

  // Decrement comments count on the post
  const postIdx = db.posts.findIndex((p: any) => p.id === comment.postId);
  if (postIdx !== -1) {
    db.posts[postIdx].commentsCount = Math.max(0, db.posts[postIdx].commentsCount - 1);
  }

  db.comments = db.comments.filter((c: any) => c.id !== req.params.id);

  // Log activity
  db.activityLogs.push({
    id: 'act_' + Date.now().toString(36),
    userId: req.user.id,
    userName: req.user.name,
    type: 'comment_deleted',
    details: `Deleted comment on a blog post.`,
    createdAt: new Date().toISOString()
  });

  writeDB(db);
  res.status(200).json({ message: 'Comment deleted successfully' });
});


// --- DASHBOARD & GENERAL METRICS ---

// GET /api/dashboard/stats
app.get('/api/dashboard/stats', authenticateToken, (req: any, res) => {
  const db = readDB();

  // Basic analytics calculations
  const totalPosts = db.posts.length;
  const totalComments = db.comments.length;
  const totalUsers = db.users.length;

  // Extract recent events, sorted descending
  const sortedLogs = [...db.activityLogs].sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  // Filter logs or stats based on administrative access if requested, 
  // but let's send general overview stats.
  res.status(200).json({
    totalPosts,
    totalComments,
    totalUsers,
    recentActivity: sortedLogs.slice(0, 15)
  });
});

// GET /api/admin/users
app.get('/api/admin/users', authenticateToken, requireAdmin, (req: any, res) => {
  const db = readDB();
  // Safe mapping, removing passwords
  const mapped = db.users.map(({ passwordHash: _, ...u }: any) => u);
  res.status(200).json(mapped);
});

// DELETE /api/admin/users/:id
app.delete('/api/admin/users/:id', authenticateToken, requireAdmin, (req: any, res) => {
  if (req.user.id === req.params.id) {
    return res.status(400).json({ error: 'Self-deletion of active administrator is guarded.' });
  }

  const db = readDB();
  const userIdx = db.users.findIndex((u: any) => u.id === req.params.id);
  if (userIdx === -1) {
    return res.status(404).json({ error: 'User does not exist.' });
  }

  const targetUser = db.users[userIdx];

  // Soft remove user
  db.users = db.users.filter((u: any) => u.id !== req.params.id);

  // Clean posts
  db.posts = db.posts.filter((p: any) => p.authorId !== req.params.id);

  // Clean comments
  db.comments = db.comments.filter((c: any) => c.authorId !== req.params.id);

  db.activityLogs.push({
    id: 'act_' + Date.now().toString(36),
    userId: req.user.id,
    userName: req.user.name,
    type: 'user_registered', // general clean event
    details: `Admin deleted user account: "${targetUser.name}" (${targetUser.email}) and purged all their assets.`,
    createdAt: new Date().toISOString()
  });

  writeDB(db);
  res.status(200).json({ message: 'User and all of their posts & comments have been deleted.' });
});

// GET /api/users/:id/profile - get public/private profile view
app.get('/api/users/:id/profile', optionalAuthenticateToken, (req: any, res) => {
  const db = readDB();
  const user = db.users.find((u: any) => u.id === req.params.id);
  if (!user) {
    return res.status(404).json({ error: 'User profile not found.' });
  }

  const userComments = db.comments.filter((c: any) => c.authorId === req.params.id);
  const userPosts = db.posts.filter((p: any) => p.authorId === req.params.id);

  const { passwordHash: _, ...safeUser } = user;

  res.status(200).json({
    user: safeUser,
    posts: userPosts,
    commentsHistory: userComments
  });
});


// --- VITE DEV MIDDLEWARE AND STATIC PRODUCTION SERVER CONFIGURATION ---
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running at http://localhost:${PORT}`);
  });
}

startServer();
