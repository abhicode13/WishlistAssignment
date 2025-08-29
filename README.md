# Unified Wishlist

A comprehensive wishlist application with a React Native Expo client and Node.js server for URL preview extraction.

## Features

- **Deep Linking**: Use `centscape://add?url=` to directly open the Add flow with URL pre-filled
- **URL Preview**: Automatically extract title, image, price, and metadata from URLs
- **Smart Deduplication**: Normalize URLs by stripping UTM parameters and tracking codes
- **Persistence**: Local storage with automatic schema migration from v1 to v2
- **Virtualized Lists**: Efficient rendering of large wishlist collections
- **Accessibility**: Full accessibility support with proper labels and hints
- **Error Handling**: Graceful error handling with retry mechanisms and fallbacks

## Project Structure

```
/
├── app/                    # React Native Expo app (TypeScript)
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── contexts/      # State management
│   │   ├── screens/       # App screens
│   │   ├── services/      # API communication
│   │   └── utils/         # Utility functions
│   ├── app.json          # Expo configuration
│   └── package.json      # App dependencies
├── server/                # Node.js server (TypeScript)
│   ├── src/
│   │   ├── middleware/   # Express middleware
│   │   ├── routes/       # API routes
│   │   ├── services/     # Business logic
│   │   └── utils/        # Server utilities
│   ├── jest.config.js    # Test configuration
│   └── package.json      # Server dependencies
├── schemas/               # JSON Schemas for validation
└── package.json          # Root project scripts
```

## Quick Start

### Prerequisites

- Node.js 18+ 
- npm or yarn
- Expo CLI (`npm install -g @expo/cli`)
- iOS Simulator or Android Emulator (for mobile testing)

### Installation

1. **Clone and install dependencies:**
   ```bash
   git clone <repository-url>
   cd unified-wishlist
   npm run install:all
   ```

2. **Start the server:**
   ```bash
   npm run dev:server
   # Server runs on http://localhost:3000
   ```

3. **Start the app:**
   ```bash
   npm run start:app
   # Opens Expo development server
   ```

4. **Run tests:**
   ```bash
   npm run verify
   # Runs all tests and type checking
   ```

## API Endpoints

### POST /preview
Extract preview data from a URL.

**Request:**
```json
{
  "url": "https://example.com/product",
  "raw_html": "<html>...</html>" // Optional
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "title": "Product Name",
    "image": "https://example.com/image.jpg",
    "price": "$29.99",
    "currency": "USD",
    "siteName": "Example Store",
    "sourceUrl": "https://example.com/product"
  }
}
```

## Security Features

- **SSRF Protection**: Blocks private/loopback IP addresses
- **Rate Limiting**: 10 requests per minute per IP
- **Input Validation**: Comprehensive URL and HTML validation
- **Content Limits**: 512KB max HTML size, 5s timeout
- **Protocol Restrictions**: Only HTTP/HTTPS allowed

## Engineering Tradeoffs & Risks

### Architecture Decisions

1. **Local Storage vs Cloud Sync**
   - **Chosen**: Local storage with AsyncStorage
   - **Tradeoff**: Simpler deployment, works offline, but no cross-device sync
   - **Risk**: Data loss if device is lost/damaged

2. **Server-side vs Client-side Preview Extraction**
   - **Chosen**: Server-side extraction
   - **Tradeoff**: Better security, consistent results, but requires server infrastructure
   - **Risk**: Server downtime affects core functionality

3. **Real-time vs Batch Processing**
   - **Chosen**: Real-time preview extraction
   - **Tradeoff**: Immediate feedback, but higher server load
   - **Risk**: Potential rate limiting and performance issues

### Performance Considerations

- **Virtualized Lists**: FlashList for efficient rendering of large datasets
- **Image Caching**: No built-in image caching (could be added with react-native-fast-image)
- **Lazy Loading**: Preview extraction only when needed
- **Memory Management**: Proper cleanup of event listeners and subscriptions

### Scalability Limitations

- **Single Server**: No load balancing or horizontal scaling
- **No Database**: In-memory storage limits concurrent users
- **Synchronous Processing**: No queue system for heavy requests
- **Static Configuration**: Hard-coded timeouts and limits

### Security Risks

- **XSS via HTML**: Raw HTML parsing could introduce vulnerabilities
- **SSRF**: Despite protections, sophisticated attacks possible
- **Rate Limiting Bypass**: IP spoofing could circumvent limits
- **Content Injection**: Malicious HTML could affect preview extraction

## Testing Strategy

### Server Tests
- **Unit Tests**: Preview extraction logic, URL validation
- **Integration Tests**: API endpoints, middleware
- **Security Tests**: SSRF protection, rate limiting
- **Performance Tests**: Timeout handling, size limits

### App Tests
- **Component Tests**: UI components, accessibility
- **Integration Tests**: Context providers, navigation
- **E2E Tests**: User workflows, deep linking

### Test Coverage Goals
- Server: >90% coverage
- App: >80% coverage
- Critical paths: 100% coverage

## Deployment

### Server Deployment
1. Build: `npm run build`
2. Environment variables:
   - `PORT`: Server port (default: 3000)
   - `NODE_ENV`: Environment (production/development)
3. Process manager: PM2 or similar
4. Reverse proxy: Nginx for SSL termination

### App Deployment
1. Expo build: `expo build:ios/android`
2. App store submission
3. Deep linking configuration
4. Production API endpoint configuration

## Monitoring & Observability

### Server Metrics
- Request rate and response times
- Error rates by endpoint
- Memory and CPU usage
- Rate limiting effectiveness

### App Metrics
- Crash reports (Expo crashlytics)
- Performance monitoring
- User engagement analytics
- Deep link usage tracking

## Future Enhancements

### Short Term (1-3 months)
- Image caching and optimization
- Offline support improvements
- Enhanced error handling
- Performance monitoring

### Medium Term (3-6 months)
- Cloud sync capabilities
- User authentication
- Social sharing features
- Advanced search and filtering

### Long Term (6+ months)
- AI-powered recommendations
- Price tracking and alerts
- Integration with e-commerce APIs
- Multi-platform support (web, desktop)

## AI Usage Disclosure

This project was developed with assistance from Claude Sonnet 4, an AI coding assistant. The AI was used for:

### Code Generation
- **Initial project structure**: Complete directory layout and file organization
- **TypeScript interfaces**: Type definitions for API responses and app state
- **React Native components**: UI components with proper styling and accessibility
- **Express server setup**: Middleware, routes, and error handling
- **Test frameworks**: Jest configuration and test structure

### Architecture Decisions
- **Project organization**: Recommended separation of concerns between client and server
- **State management**: Suggested Context API with useReducer for complex state
- **Security patterns**: Implemented SSRF protection and rate limiting
- **Error handling**: Comprehensive error boundaries and user feedback

### Code Quality
- **TypeScript usage**: Strict typing throughout the codebase
- **Accessibility**: Proper accessibility labels and ARIA roles
- **Performance**: Virtualized lists and efficient rendering patterns
- **Testing**: Comprehensive test coverage with proper mocking

### Why AI Was Used
1. **Rapid Prototyping**: Generate working code quickly for evaluation
2. **Best Practices**: Ensure modern React Native and Node.js patterns
3. **Security**: Implement proper security measures from the start
4. **Consistency**: Maintain consistent coding style across the project
5. **Documentation**: Generate comprehensive README and inline comments

The AI-generated code was reviewed, modified, and enhanced by the developer to ensure it meets specific requirements and follows project standards. All critical business logic and security measures were validated independently.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For issues and questions:
1. Check existing issues
2. Create a new issue with detailed description
3. Include device/OS information for app issues
4. Provide server logs for backend issues

---

**Note**: This is a development version. Production deployment requires additional security hardening, monitoring, and infrastructure setup.
