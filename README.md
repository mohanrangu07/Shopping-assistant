# AI Shopping Assistant

A generalized AI-powered personal shopping assistant that helps users find and purchase items by understanding natural language queries and providing intelligent suggestions.

## Features

- **Natural Language Processing**: Describe what you need in plain English
- **AI-Powered Suggestions**: Get intelligent item recommendations based on your requirements
- **Interactive Shopping Lists**: Add/remove items with real-time updates
- **Order Summary**: View total cost and item count before finalizing
- **User Authentication**: Secure user registration and login
- **Responsive Design**: Works on desktop and mobile devices

## Technology Stack

### Frontend
- React 18
- Vite
- Tailwind CSS
- shadcn/ui components
- React Router

### Backend
- Flask (Python)
- SQLAlchemy (Database ORM)
- OpenAI API (AI suggestions)
- SQLite (Database)

## Getting Started

### Prerequisites
- Node.js (v20+)
- Python (v3.11+)
- pnpm or npm

### Installation

1. Clone the repository:
```bash
git clone https://github.com/mohanrangu07/Shopping-assistant.git
cd Shopping-assistant
```

2. Set up the backend:
```bash
cd server
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

3. Set up environment variables:
```bash
export OPENAI_API_KEY="your-openai-api-key"
export OPENAI_API_BASE="https://api.openai.com/v1"
```

4. Set up the frontend:
```bash
cd ../client
pnpm install
```

### Running the Application

1. Start the backend server:
```bash
cd server
source venv/bin/activate
python src/main.py
```

2. Start the frontend development server:
```bash
cd client
pnpm run dev
```

3. Open your browser and navigate to `http://localhost:5173`

### Building for Production

1. Build the frontend:
```bash
cd client
pnpm run build
```

2. Copy built files to Flask static directory:
```bash
cp -r dist/* ../server/src/static/
```

3. Run the Flask server to serve the full application:
```bash
cd ../server
source venv/bin/activate
python src/main.py
```

## Usage Examples

### Example Queries
- "I want to start a mushroom farm for my business"
- "I need running shoes for marathon training"
- "I want to set up a home office"
- "I need camping gear for a weekend trip"

### User Flow
1. Register/Login to your account
2. Enter a natural language description of what you need
3. Review AI-generated suggestions
4. Add/remove items from your shopping list
5. View order summary with total cost
6. Finalize your order

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user

### Shopping
- `POST /api/shopping/create-list` - Create new shopping list with AI suggestions
- `GET /api/shopping/lists` - Get user's shopping lists
- `GET /api/shopping/lists/<id>` - Get specific shopping list
- `PUT /api/shopping/items/<id>/status` - Update item status
- `GET /api/shopping/lists/<id>/summary` - Get order summary

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- OpenAI for providing the AI capabilities
- shadcn/ui for the beautiful UI components
- The React and Flask communities for excellent documentation

