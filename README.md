# Outings

### A life well explored.

![React](https://img.shields.io/badge/React-Frontend-61DAFB?logo=react)
![Django](https://img.shields.io/badge/Django-Backend-092E20?logo=django)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-4169E1?logo=postgresql)
![Vercel](https://img.shields.io/badge/Vercel-Deployed-black?logo=vercel)
![Render](https://img.shields.io/badge/Render-Backend-46E3B7?logo=render)

Outings is a full-stack personal travel and lifestyle journal
designed to help users document, organize, visualize and
rediscover their real-world experiences.

From discovering a new café to visiting a museum or exploring
a new city, Outings brings personal memories together in a
single digital workspace.

**[Explore the Live Application](https://outings-beta.vercel.app)**

---

## Application Preview

![Outings Landing Page](screenshots/outings%2001.png)

---

## Features

### 01. Interactive Explore Map

Visualize your real-world experiences through an interactive
map powered by Leaflet and OpenStreetMap.

- Interactive location-based experience markers.
- Location search using Geoapify.
- Category-based map markers.
- Direct location selection on the map.
- Personal outing management.

![Explore Map](screenshots/outings%2002.png)

### 02. Create an Outing

Capture meaningful experiences with detailed information,
photographs and personal reflections.

- Experience title and category.
- Place and location information.
- Ratings and personal reviews.
- Visit date selection.
- Multiple photograph uploads.
- Public and private visibility settings.

![Add Outing](screenshots/outings%2003.png)

### 03. My Journal

A personalized digital journal that brings all your
experiences together.

- Browse previously recorded outings.
- View experience details and photographs.
- Organize experiences by category and location.
- Edit and delete existing outings.
- Manage experience visibility.

![My Journal](screenshots/outings%2004.png)

### 04. Discover

Explore experiences shared publicly by other users
and discover interesting destinations.

- Community-shared experiences.
- Category-based discovery.
- Public experience stories.
- Destination bookmarking.

![Discover](screenshots/outings%2005.png)

### 05. Wishlist

Save interesting destinations and organize places
you would like to explore in the future.

- Bookmark destinations.
- Manage saved places.
- Remove destinations from your wishlist.

![Wishlist](screenshots/outings%2006.png)

### 06. Analytics Dashboard

Understand your exploration habits through personalized
statistics and activity insights.

- Total outings.
- Unique places visited.
- Cities explored.
- Average experience rating.
- Favorite categories.
- Activity trends.
- Personal exploration highlights.

![Dashboard](screenshots/outings%2007.png)

### 07. Rewind

Rediscover your favorite memories through interactive
monthly and yearly experience summaries.

- Monthly and yearly summaries.
- Favorite experience categories.
- Memorable outings.
- Personal exploration statistics.
- Interactive story-based presentation.

![Rewind](screenshots/outings%2008.png)

---

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, Vite |
| Styling | CSS |
| Programming Language | Python, JavaScript |
| Backend | Django |
| REST API | Django REST Framework |
| Development Database | SQLite |
| Production Database | Neon PostgreSQL |
| Authentication | JWT, SimpleJWT |
| HTTP Client | Axios |
| State Management | React Context API |
| Interactive Maps | Leaflet, OpenStreetMap |
| Geocoding | Geoapify |
| Photograph Storage | Cloudinary |
| Application Server | Gunicorn |
| Static File Management | WhiteNoise |
| Frontend Hosting | Vercel |
| Backend Hosting | Render |
| Version Control | Git, GitHub |

---

## System Architecture

```mermaid
flowchart TD
    U[User Browser]
    F[React Frontend - Vercel]
    B[Django REST API - Render]
    A[JWT Authentication]
    D[(Neon PostgreSQL)]
    C[Cloudinary Storage]
    G[Geoapify API]
    M[OpenStreetMap]

    U --> F
    F <-->|HTTPS REST API| B
    B --> A
    B <--> D
    B <--> C
    F <--> G
    F <--> M
```

Outings follows a decoupled client-server architecture.

The React frontend communicates with Django through REST APIs.
Django handles authentication, authorization, business logic,
validation and database operations.

PostgreSQL provides persistent relational data storage,
while Cloudinary manages uploaded photographs.

Leaflet, OpenStreetMap and Geoapify provide interactive
mapping and location-based functionality.

---

## Backend Modules

| Module | Responsibility |
|---|---|
| Accounts | Registration, authentication and user profiles |
| Places | Location information and experience categories |
| Experiences | Outing management, reviews and photographs |
| Wishlist | Saved destinations |
| Dashboard | Personal statistics and analytics |
| Rewind | Monthly and yearly experience summaries |

---

## Database Design

The application uses relational database models to manage
users, categories, locations, experiences, photographs
and saved destinations.

```mermaid
erDiagram
    USER ||--o{ EXPERIENCE : creates
    CATEGORY ||--o{ PLACE : classifies
    PLACE ||--o{ EXPERIENCE : contains
    EXPERIENCE ||--o{ EXPERIENCE_PHOTO : includes
    USER ||--o{ WISHLIST_ITEM : saves
    PLACE ||--o{ WISHLIST_ITEM : references
```

---

## Authentication and Security

- JWT-based user authentication.
- Access and refresh token management.
- Protected frontend routes.
- Authenticated API endpoints.
- User-specific experience management.
- Public and private experience visibility.
- Authenticated Cloudinary photograph storage.
- Photograph file type and size validation.
- API request throttling.
- Environment-based configuration.
- HTTPS communication.
- Configured CORS policies.

Additional security hardening and privacy verification
remain planned before broader public adoption.

---

## Project Structure

```text
Outings/
├── backend/
│   ├── accounts/
│   ├── config/
│   ├── places/
│   ├── experiences/
│   ├── wishlist/
│   ├── dashboard/
│   ├── rewind/
│   ├── manage.py
│   ├── requirements.txt
│   ├── categories.json
│   └── build.sh
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   └── styles/
│   ├── package.json
│   └── vercel.json
│
├── screenshots/
│   ├── outings 01.png
│   ├── outings 02.png
│   ├── outings 03.png
│   ├── outings 04.png
│   ├── outings 05.png
│   ├── outings 06.png
│   ├── outings 07.png
│   └── outings 08.png
│
├── .gitignore
└── README.md
```

---

## Local Installation

### Prerequisites

- Python 3.13
- Node.js compatible with the project's Vite version
- npm
- Git
- Geoapify API key

### 1. Clone the Repository

```bash
git clone https://github.com/anxiush/Outings.git
cd Outings
```

Repository access is required if the repository is private.

### 2. Backend Setup

Create a Python virtual environment.

```bash
python -m venv .venv
```

Activate the environment on Windows PowerShell.

```powershell
.\.venv\Scripts\Activate.ps1
```

Install backend dependencies.

```bash
cd backend
pip install -r requirements.txt
```

Create a `.env` file inside the backend directory.

```env
DJANGO_SECRET_KEY=your-development-secret-key
DJANGO_DEBUG=True
DJANGO_ALLOWED_HOSTS=localhost,127.0.0.1
CORS_ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
```

Apply database migrations.

```bash
python manage.py migrate
```

Load the experience categories.

```bash
python manage.py loaddata categories.json
```

Start the Django development server.

```bash
python manage.py runserver
```

Backend URL:

http://127.0.0.1:8000

### 3. Frontend Setup

Open a separate terminal from the project root.

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend directory.

```env
VITE_API_URL=http://127.0.0.1:8000/api/
VITE_GEOAPIFY_API_KEY=your-geoapify-api-key
```

Start the React development server.

```bash
npm run dev
```

Frontend URL:

http://localhost:5173

---

## Cloud Deployment

Outings uses a distributed cloud deployment architecture.

| Service | Platform |
|---|---|
| React Frontend | Vercel |
| Django Backend | Render |
| PostgreSQL Database | Neon |
| Photograph Storage | Cloudinary |
| Source Code | GitHub |

Production credentials are managed through hosting
environment variables rather than committed to source control.

The backend uses free-tier hosting and may experience
cold-start delays after periods of inactivity.

### Live Application

**https://outings-beta.vercel.app**

---

## Engineering Highlights

- Full-stack application development.
- REST API architecture and integration.
- Relational database modeling.
- JWT authentication and authorization.
- React Context API state management.
- Reusable components and custom hooks.
- Interactive mapping and geocoding.
- Cloud-based photograph management.
- Multipart file uploads and validation.
- Personalized data aggregation and analytics.
- Development and production environment separation.
- Git-based cloud deployment workflows.
- Responsive user interface design.

---

## Future Improvements

- AI-powered destination recommendations.
- Trip planning and itinerary management.
- Collaborative travel journals.
- Social interactions and following.
- Advanced search and filtering.
- Progressive Web App support.
- Automated testing and monitoring.
- Additional security and privacy hardening.
- Performance and accessibility improvements.

---

## Author

**Anush Cholkar**

Python Full-Stack Developer

B.Tech Computer Science and Engineering
with Artificial Intelligence specialization.

[GitHub Profile](https://github.com/anxiush)

---

## Project Status

**Version 1.0 — Deployed Portfolio Project**

Core application functionality has been implemented,
deployed and manually tested.

Outings was developed as a hands-on full-stack project
to explore modern web development, location-based services,
relational databases, authentication and cloud deployment.

---

*A life well explored.*