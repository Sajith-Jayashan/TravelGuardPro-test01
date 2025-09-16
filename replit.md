# Global Travel Safety Dashboard

## Overview

This is a comprehensive travel information dashboard that aggregates data from multiple external APIs to provide travelers with safety, weather, and country information in one place. The application features a React frontend built with TypeScript and Tailwind CSS, an Express.js backend, and uses Drizzle ORM for database operations with PostgreSQL. The system integrates with REST Countries API, OpenWeatherMap API, and Travel Advisory API to deliver real-time travel intelligence.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack Query (React Query) for server state management and caching
- **UI Library**: Radix UI primitives with shadcn/ui components for consistent design
- **Styling**: Tailwind CSS with CSS custom properties for theming support
- **Form Handling**: React Hook Form with Zod validation for type-safe forms

### Backend Architecture  
- **Framework**: Express.js with TypeScript for RESTful API endpoints
- **Database ORM**: Drizzle ORM with PostgreSQL for type-safe database operations
- **Data Storage**: Dual storage approach - in-memory storage for development and PostgreSQL for production
- **API Integration**: Server-side aggregation of multiple external APIs (REST Countries, OpenWeatherMap, Travel Advisory)
- **Error Handling**: Centralized error handling middleware with proper HTTP status codes

### Database Design
- **Schema**: Single `travel_records` table with JSONB column for flexible country data storage
- **Primary Key**: UUID generation using PostgreSQL's `gen_random_uuid()` function  
- **Indexing**: Optimized for country name lookups and timestamp-based queries
- **Migration**: Drizzle Kit for schema migrations and database versioning

### Authentication & Authorization
- Currently implements session-based architecture preparation but no active authentication
- Ready for future implementation of user management and personalized features
- Toast notification system for user feedback on actions

## External Dependencies

### Third-Party APIs
- **REST Countries API**: Provides comprehensive country information including flags, capitals, population, and currency data
- **OpenWeatherMap API**: Supplies current weather conditions, forecasts, and meteorological data
- **Travel Advisory API**: Delivers safety ratings, travel advisories, and security information

### Database Services
- **Neon Database**: Serverless PostgreSQL database with connection pooling
- **Connection Management**: Uses `@neondatabase/serverless` for optimized serverless connections

### Development Tools
- **Drizzle Kit**: Database schema management and migration tools
- **Vite**: Fast build tool with HMR for development experience
- **ESBuild**: Production bundling for optimal performance
- **PostCSS**: CSS processing with Tailwind CSS and Autoprefixer

### UI & Styling Dependencies
- **Radix UI**: Accessible, unstyled UI primitives for complex components
- **Tailwind CSS**: Utility-first CSS framework with custom design system
- **Lucide React**: Consistent icon library for UI elements
- **Date-fns**: Date manipulation and formatting utilities

### Development Experience
- **TypeScript**: Full type safety across frontend, backend, and shared schemas
- **Zod**: Runtime type validation and schema definition
- **React Query**: Intelligent caching, background updates, and error handling for API calls