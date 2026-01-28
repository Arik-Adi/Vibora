# Vibora: The Ultimate Padel Matchmaking & Community Platform

## 1. Product Vision
Vibora is a high-performance web application designed to eliminate the "missing fourth player" problem in the Padel world. It fosters a professional yet social environment where players can find matches that match their skill level, fill last-minute cancellations, and network with like-minded individuals.

## 2. Core Features & Functionality

### A. Smart Matching Engine
- **Level-Based Filtering**: Matches are primarily displayed based on the user's declared skill level (1.0–7.0) to ensure competitive and enjoyable games.
- **Geo-Location Search**: Integration with maps to find games within a specific radius (e.g., 5km, 10km, 25km) or at specific favorite clubs.

### B. SOS - Emergency Fill
- **The "Last Minute" Trigger**: When a player cancels within a short window (e.g., < 3 hours), the organizer can toggle SOS Mode.
- **High Priority**: SOS matches are pinned to the top of the feed with a distinct visual style (pulsing red/orange) and trigger immediate Push Notifications to nearby relevant players.

### C. Padel CV (User Profile)
- **Trust Building**: Beyond basic info (name, age), profiles include a "Reliability Score" and "Skill Validation" from previous teammates.
- **Networking Tags**: Users can add professional or personal interest tags (e.g., #SoftwareDev, #RealEstate, #Fitness) to facilitate networking on the court.

### D. Real-Time Interactions
- **In-App Chat**: A temporary group chat is automatically created once a match is "Full" (4 players) for final coordination, keeping personal phone numbers private.
- **Approval Workflow**: Organizers have full control to "Approve" or "Decline" applicants based on their profile and ratings.

## 3. User Journey
1. **Onboarding**: Fast login via Google OAuth or Email. Users set up their "Padel Identity" (Level, Home Club, Interests).
2. **Discovery**: The main dashboard shows a live feed of "Open Games" or "Players Needed" nearby.
3. **Action**: A user either creates a new match or requests to join an existing one.
4. **Confirmation**: Real-time notification (Push/Email) when an application is accepted or a game is finalized.

## 4. Technical Architecture

### Frontend (Angular)
- **PWA (Progressive Web App)**: Built to feel like a native app with "Add to Home Screen" capability, offline caching, and high performance on mobile devices.
- **State Management**: Utilizing Angular Signals for reactive, high-speed UI updates.
- **Responsive UI**: Mobile-first approach using Tailwind CSS.

### Backend (Node.js)
- **API**: Scalable RESTful API (Express or NestJS).
- **Real-Time**: Socket.io for live game status updates and instant messaging.
- **Background Jobs**: Handling notification queues and automated "SOS" escalations.

### Database (PostgreSQL & Redis)
- **PostgreSQL**: Relational data for users, match history, and reviews.
- **PostGIS**: Extension for high-performance spatial queries (finding games by coordinates).
- **Redis**: Fast-access caching for active match listings and session management.

## 5. Notification Logic

| Trigger | Channel | Urgency |
| :--- | :--- | :--- |
| New Applicant | Push Notification | High |
| Application Approved | Push Notification | High |
| SOS Game Nearby | Push + Email | Critical |
| New Chat Message | Push Notification | Medium |
| Weekly Summary | Email | Low |

## 6. Initial Database Schema

```sql
-- Users Table
id: UUID (Primary Key)
email: String
full_name: String
level: Float (1.0 - 7.0)
avatar_url: String
interests: Array[String]
location: Geography(Point)

-- Matches Table
id: UUID
organizer_id: UUID (FK)
club_id: UUID
start_time: DateTime
required_level_min: Float
required_level_max: Float
status: Enum (OPEN, FULL, SOS, COMPLETED)
slots_needed: Integer

-- Applications Table
id: UUID
match_id: UUID (FK)
applicant_id: UUID (FK)
status: Enum (PENDING, APPROVED, REJECTED)
```

## 7. Scalability & Deployment
- **Infrastructure**: Deployment on Vercel (Frontend) and AWS/Heroku (Backend).
- **Media**: Cloudinary for on-the-fly image optimization of user profile photos.
- **Load Balancing**: Stateless backend design to allow horizontal scaling during peak evening hours.
