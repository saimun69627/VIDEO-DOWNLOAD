# VideoFlex - Social Media Video Downloader

## Overview

VideoFlex is a modern web application that allows users to download videos from popular social media platforms including YouTube, TikTok, Instagram, and Facebook. The application provides a clean, responsive interface with real-time download progress tracking and supports multiple video formats and quality options.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool for fast development and optimized production builds
- **UI Framework**: Comprehensive component library based on Radix UI primitives with shadcn/ui styling system for consistent, accessible components
- **Styling**: Tailwind CSS with custom CSS variables for theming, supporting both light and dark modes with seamless theme switching
- **State Management**: TanStack React Query for server state management, caching, and automatic refetching of download status
- **Routing**: Wouter for lightweight client-side routing with minimal bundle size impact
- **Forms**: React Hook Form with Zod validation for type-safe form handling and input validation

### Backend Architecture
- **Runtime**: Node.js with Express.js server framework using ES modules for modern JavaScript features
- **Language**: TypeScript throughout the entire stack for type safety and better developer experience
- **API Design**: RESTful API with structured error handling, request logging, and proper HTTP status codes
- **Video Processing**: Pluggable architecture ready for integration with video processing tools like yt-dlp
- **Storage**: Interface-based storage system with in-memory implementation, easily replaceable with database solutions

### Data Storage Solutions
- **ORM**: Drizzle ORM configured for PostgreSQL with type-safe schema definitions and automatic migrations
- **Database**: PostgreSQL via Neon serverless driver for scalable cloud database hosting
- **Schema Design**: 
  - Users table for future authentication implementation
  - VideoDownloads table for tracking download history with status, progress, and metadata
- **Migrations**: Drizzle-kit for database schema migrations and version control

### Component Architecture
- **Design System**: Modular component library with consistent theming using CSS custom properties
- **Platform Detection**: Automatic platform detection from URLs (YouTube, TikTok, Instagram, Facebook)
- **Responsive Design**: Mobile-first approach with adaptive layouts and touch-friendly interfaces
- **Accessibility**: ARIA-compliant components using Radix UI primitives for keyboard navigation and screen readers

### Video Processing Pipeline
- **Metadata Extraction**: Platform-specific URL parsing with mock metadata fetching ready for real implementation
- **Format Support**: 
  - Video downloads in MP4 format
  - Audio extraction in MP3 format
  - Multiple quality options (1080p, 720p, 480p, 360p)
- **Progress Tracking**: Real-time download progress monitoring with WebSocket-ready architecture
- **Status Management**: Comprehensive status tracking (pending, processing, completed, failed)

### Development and Build System
- **Build Tool**: Vite for fast Hot Module Replacement (HMR) and optimized production builds
- **Development**: Custom development server with error overlays and debugging tools
- **TypeScript**: Strict type checking across client, server, and shared code
- **Path Aliases**: Organized import structure with @ aliases for clean code organization

## External Dependencies

### Database Services
- **Neon Database**: Serverless PostgreSQL hosting for production deployments
- **connect-pg-simple**: PostgreSQL session store for future authentication implementation

### UI and Styling
- **Radix UI**: Headless UI primitives for accessible component foundations
- **Tailwind CSS**: Utility-first CSS framework with PostCSS processing
- **Lucide React**: Consistent icon library with tree-shaking support

### Development Tools
- **Replit Integration**: Development environment integration with cartographer plugin and error modal
- **ESBuild**: Fast JavaScript bundler for production server builds
- **TSX**: TypeScript execution for development server

### Future Integrations
- **Video Processing**: Architecture ready for yt-dlp or similar video download libraries
- **Authentication**: Session management and user authentication system
- **File Storage**: Pluggable storage interface for cloud file hosting services
- **Progress Tracking**: WebSocket or Server-Sent Events for real-time download updates