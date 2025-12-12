# Zone01 Athens Profile Dashboard

A modern web application that provides a visual dashboard for Zone01 Athens students to track their coding progress, skills development, and project achievements.

## 🎯 Features

- **Secure Authentication**: Login with Zone01 credentials
- **User Statistics Dashboard**: 
  - Total XP earned
  - Username display
  - Top skills showcase
  - Audit ratio tracking
- **Interactive Data Visualizations**:
  - XP Progress Chart (cumulative XP over time)
  - Skills Distribution Chart (top skills breakdown)
  - Audit Ratio Visualization
- **Real-time Data**: Fetches live data from Zone01's GraphQL API
- **Responsive Design**: Clean, modern UI that works on all devices

## 🛠️ Tech Stack

### Backend
- **Python 3.x** with Flask framework
- **Flask-CORS**: Handle cross-origin requests
- **Requests**: HTTP library for API proxying

### Frontend
- **Vanilla JavaScript**: No frameworks, pure JS
- **SVG**: Custom chart rendering
- **CSS3**: Modern styling with CSS variables
- **HTML5**: Semantic markup

## 📁 Project Structure

```
01-proxy/
├── server.py           # Flask CORS proxy server
├── index.html          # Main HTML structure
├── app.js              # Main application logic
├── auth.js             # Authentication module
├── graphql.js          # GraphQL query handlers
├── charts.js           # SVG chart rendering
├── styles.css          # Modern dashboard styling
└── requirements.txt    # Python dependencies
```

## 🚀 Getting Started

### Prerequisites

- Python 3.7 or higher
- pip (Python package manager)
- Active Zone01 Athens account

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd 01-proxy
   ```

2. **Install Python dependencies**
   ```bash
   pip install -r requirements.txt
   ```

3. **Run the server**
   ```bash
   python server.py
   ```

4. **Access the application**
   
   Open your browser and navigate to:
   ```
   http://localhost:5000
   ```

## 📊 How It Works

### Architecture

```
Browser (Frontend)
    ↓
Flask CORS Proxy (localhost:5000)
    ↓
Zone01 Platform API (platform.zone01.gr)
```

### Authentication Flow

1. User enters credentials (username/email and password)
2. Credentials are encoded in Base64 for Basic Auth
3. Flask proxy forwards request to Zone01 API
4. JWT token is received and stored in localStorage
5. Token is used for subsequent GraphQL queries

### Data Fetching

The application fetches the following data via GraphQL:
- **User Information**: Username and ID
- **XP Transactions**: All XP earned in Athens/div-01 program
- **Project Progress**: Grades and completion status
- **Skills Data**: Skill types and amounts
- **Audit Information**: Given and received audits

### Charts

All charts are rendered using pure SVG (no external libraries):
- **XP Chart**: Shows cumulative XP growth over time
- **Skills Chart**: Bar chart of top skills by amount
- **Audit Ratio Chart**: Visual representation of audit balance

## 🔑 Environment

The application connects to:
- **API Base**: `https://platform.zone01.gr`
- **GraphQL Endpoint**: `/api/graphql-engine/v1/graphql`
- **Auth Endpoint**: `/api/auth/signin`

## 📝 API Endpoints

### Backend Routes

- `GET /` - Serve main HTML page
- `GET /<filename>` - Serve static files
- `POST /api/auth/signin` - Proxy authentication requests
- `POST /api/graphql` - Proxy GraphQL queries

## 🎨 Features Breakdown

### Statistics Display
- **Total XP**: Sum of all XP transactions in the Athens program
- **Audit Ratio**: Ratio of audits given vs received
- **Top Skills**: Top 3 skills by accumulated points

### Data Filtering
- All data is filtered for Athens division 1 (`/athens/div-01`)
- Only relevant projects and progress are displayed

## 🔒 Security

- JWT tokens stored in localStorage (client-side)
- CORS enabled for local development
- Basic authentication for login
- No sensitive data hardcoded

## 🐛 Troubleshooting

**Login fails:**
- Verify your Zone01 credentials
- Check that the server is running on port 5000
- Ensure you have internet connection

**No data displays:**
- Check browser console for errors
- Verify JWT token in localStorage
- Confirm your Zone01 account has data in Athens program

**Charts not rendering:**
- Check that browser supports SVG
- Ensure data is being fetched successfully
- Look for JavaScript errors in console

## 📦 Dependencies

```
Flask==3.0.0          # Web framework
flask-cors==4.0.0     # CORS handling
requests==2.31.0      # HTTP library
gunicorn==21.2.0      # Production server
```

## 🚀 Production Deployment

For production deployment with Gunicorn:

```bash
gunicorn server:app
```

## 📄 License

This project is for educational purposes as part of the Zone01 Athens curriculum.

## 👥 Contributing

This is a student project. Feel free to fork and customize for your own use.

## 🙏 Acknowledgments

- Zone01 Athens for the educational platform
- GraphQL API provided by Zone01

---

**Note**: This application requires valid Zone01 Athens credentials to function. It's designed specifically for Zone01 students to visualize their progress.