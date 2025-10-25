# Medical Quiz Application

A full-stack web application for medical education with user authentication, progress tracking, and quiz management.

## Features

✅ **User Authentication** - Secure login and registration system with JWT tokens
✅ **Progress Tracking** - Save and track quiz progress across sessions  
✅ **Question Categories** - Filter questions by medical specialty
✅ **Performance Statistics** - View accuracy rates and completed questions
✅ **Responsive Design** - Works on desktop, tablet, and mobile devices
✅ **Secure Backend** - SQLite database with bcrypt password hashing

## Technology Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Node.js, Express.js
- **Database**: SQLite3
- **Authentication**: JWT (JSON Web Tokens)
- **Security**: bcrypt for password hashing

## Installation

### Prerequisites

- Node.js (version 14 or higher)
- npm (comes with Node.js)

### Local Development Setup

1. **Clone or download the project files**

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run the setup script** (this will organize files and fix data issues)
   ```bash
   npm run setup
   ```

4. **Start the server**
   ```bash
   npm start
   ```
   Or for development with auto-reload:
   ```bash
   npm run dev
   ```

5. **Access the application**
   Open your browser and visit: `http://localhost:3000`

## File Structure

```
medical-quiz-app/
├── server.js           # Main backend server
├── setup.js           # Setup and data processing script
├── package.json       # Node.js dependencies
├── quiz.db           # SQLite database (created automatically)
├── public/           # Static files directory
│   ├── index.html    # Frontend application
│   ├── questions.json # Quiz questions data
│   └── *.png         # Question images
└── README.md         # This file
```

## Deployment Options

### ⚠️ Important: GitHub Pages Limitation

**This application CANNOT be hosted on GitHub Pages** because it requires a backend server for authentication and database operations. GitHub Pages only supports static websites.

### Option 1: Deploy to Heroku (Free Tier Available)

1. **Create a Heroku account** at https://heroku.com

2. **Install Heroku CLI** from https://devcenter.heroku.com/articles/heroku-cli

3. **Prepare for deployment**
   ```bash
   git init
   heroku create your-app-name
   ```

4. **Add a Procfile** (create this file in root directory)
   ```
   web: node server.js
   ```

5. **Deploy**
   ```bash
   git add .
   git commit -m "Initial deployment"
   git push heroku main
   ```

### Option 2: Deploy to Vercel

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Create vercel.json** in root directory:
   ```json
   {
     "version": 2,
     "builds": [
       {
         "src": "server.js",
         "use": "@vercel/node"
       }
     ],
     "routes": [
       {
         "src": "/(.*)",
         "dest": "server.js"
       }
     ]
   }
   ```

3. **Deploy**
   ```bash
   vercel
   ```

### Option 3: Deploy to Railway

1. **Create account** at https://railway.app

2. **Connect GitHub repository** or use Railway CLI

3. **Deploy directly** - Railway auto-detects Node.js apps

### Option 4: Deploy to Render

1. **Create account** at https://render.com

2. **Create new Web Service**

3. **Connect GitHub repository**

4. **Configure**:
   - Build Command: `npm install`
   - Start Command: `npm start`

### Option 5: Self-Hosting on VPS

For production deployment on a VPS (DigitalOcean, AWS EC2, etc.):

1. **Setup Node.js on your server**
   ```bash
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs
   ```

2. **Clone your application**
   ```bash
   git clone your-repo-url
   cd medical-quiz-app
   npm install
   ```

3. **Use PM2 for process management**
   ```bash
   npm install -g pm2
   pm2 start server.js
   pm2 startup
   pm2 save
   ```

4. **Setup Nginx as reverse proxy**
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;
       
       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

## Environment Variables

For production, set these environment variables:

```bash
PORT=3000                    # Server port
JWT_SECRET=your-secret-key   # Change this to a secure random string
NODE_ENV=production          # Set to production for deployment
```

## Security Considerations

1. **Change JWT Secret**: Always use a strong, unique JWT secret in production
2. **HTTPS**: Use HTTPS in production (most platforms provide this automatically)
3. **Database**: For production, consider migrating to PostgreSQL or MySQL
4. **Rate Limiting**: Consider adding rate limiting for API endpoints
5. **CORS**: Configure CORS appropriately for your domain

## Database Schema

The application uses SQLite with the following tables:

- **users**: User accounts with hashed passwords
- **user_progress**: Question attempts and results
- **quiz_sessions**: Quiz session tracking

## API Endpoints

- `POST /api/register` - User registration
- `POST /api/login` - User login
- `GET /api/profile` - Get user profile (authenticated)
- `GET /api/questions` - Get quiz questions (authenticated)
- `POST /api/progress` - Save question progress (authenticated)
- `GET /api/stats` - Get user statistics (authenticated)
- `POST /api/sessions` - Create quiz session (authenticated)

## Troubleshooting

### Common Issues

1. **Port already in use**
   - Change the PORT in server.js or use environment variable
   
2. **Database errors**
   - Delete quiz.db and restart the server to recreate it
   
3. **Missing images**
   - Ensure all .png files are in the public directory
   
4. **Authentication failures**
   - Check that JWT_SECRET is set consistently
   
5. **CORS errors**
   - Update CORS settings in server.js for your domain

### Development Tips

- Use `npm run dev` for auto-reload during development
- Check browser console for frontend errors
- Check server console for backend errors
- SQLite database can be viewed with DB Browser for SQLite

## Data Management

### Fixing Question Data

The setup script automatically fixes:
- Missing extended options (F-L) for certain questions
- Category field consistency
- Invalid or null values

### Adding New Questions

Add questions to `public/questions.json` in this format:
```json
{
  "Q#": 1234,
  "Question Stem": "Question text here",
  "A": "Option A",
  "B": "Option B",
  "C": "Option C",
  "D": "Option D",
  "E": "Option E",
  "Answer": "C",
  "Category": "Medicine"
}
```

## Contributing

To contribute:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is for educational purposes. Ensure you have appropriate permissions for any medical content used.

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review server logs for errors
3. Ensure all dependencies are installed
4. Verify database file permissions

## Performance Optimization

For better performance in production:
1. Enable gzip compression
2. Use CDN for static assets
3. Implement caching strategies
4. Optimize images
5. Consider database indexing

---

## Next plan: Prepare repo & deployment (what I recommend next)

1. Create a GitHub repository named `medical-quiz-app` and push this project. I will initialize git and create the first commit locally; you can allow me to create the remote repo or provide a URL and credentials.

2. Add `questions.json` to the project root (or `public/questions.json`) if you have the dataset. The app currently fails to load questions if `questions.json` is missing — `setup.js` will copy and fix it into `public/`.

3. Choose a Node-capable host for the full app (backend + SQLite): Render, Railway, Heroku, or Vercel (serverless). Recommendation: Render or Railway for simplest full-app deploy.

4. Set environment variables in the host: `JWT_SECRET` (strong secret) and `PORT` if needed. Optionally persist `quiz.db` or switch to a managed DB (Postgres) for production.

5. After deployment, point the frontend `API_URL` to the deployed backend URL (or keep relative `/api` if backend and frontend are hosted together).

6. As a follow-up: add automated tests (basic auth + questions API) and CI (GitHub Actions) to run tests and lint on pushes.

---

If you want, I can create the GitHub repo now and push the code (default name: `medical-quiz-app`, public). Reply "Create and push" to allow me to attempt that, or provide a different repo name/visibility.


**Note**: This application requires a backend server and cannot run on static hosting platforms like GitHub Pages. Choose one of the deployment options above that supports Node.js applications.
