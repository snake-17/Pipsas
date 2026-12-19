# Picsas — Pizza Ordering Platform

Picsas is a full-stack pizza ordering application developed as a personal portfolio project to practice and demonstrate backend development with Java and Spring Boot.

The application provides a REST API for managing pizzas, customer authentication, shopping carts, and the order checkout process. It also includes a React frontend that consumes the API and provides a user interface for browsing pizzas and placing orders.

## Tech Stack

### Backend
- Java 21
- Spring Boot
- Spring Data JPA / Hibernate
- Spring Security
- JWT Authentication
- MySQL
- Gradle
- MapStruct
- Lombok
- Springdoc OpenAPI / Swagger

### Frontend
- React 19
- TypeScript
- Vite
- CSS

## Features

### Authentication and Authorization
- User registration and login.
- JWT-based authentication.
- Password hashing with BCrypt.
- Role-based access control using Spring Security.
- Different permissions for application roles.

### Pizza Catalog
- Retrieve pizzas using pagination.
- Search pizzas by name.
- Filter pizzas by ingredients.
- Retrieve available pizzas.
- Sort available pizzas by price and direction.
- Create, update, and delete pizzas with permission checks.

### Shopping Cart and Orders
- Create and retrieve a customer's shopping cart.
- Add pizzas to an order.
- Update item quantities and remove items.
- Validate order ownership and order status.
- Calculate order totals.
- Checkout with a selected fulfillment method.
- Cancel active shopping carts.
- Simulate payment processing.

### Scheduled Tasks
- Automatically expire inactive shopping carts.
- Scheduled expiration runs every minute and checks carts that have been inactive for more than 15 minutes.

### Order Management
- Retrieve orders and order summaries.
- Query orders by date and fulfillment method.
- Execute database operations through Spring Data repositories and custom queries.

## Architecture

The backend follows a layered structure to separate HTTP handling, business logic, and data persistence.

```text
backend/
└── src/main/java/com/alexis/picsas/
    ├── persistence/
    │   ├── audit/
    │   ├── entity/
    │   ├── mapper/
    │   ├── projection/
    │   └── repository/
    │
    ├── service/
    │   ├── dto/
    │   └── exception/
    │
    └── web/
        ├── config/
        ├── controller/
        └── exception/

frontend-picsas/
└── src/
    ├── components/
    ├── context/
    ├── pages/
    ├── services/
    └── types/
```

**Backend responsibilities:**
- `web`: REST controllers, security configuration, JWT filters, and exception handling.
- `service`: business rules, authentication, and application logic.
- `persistence`: JPA entities, repositories, database queries, and mapping.

**Frontend responsibilities:**
- `pages` and `components`: application screens and reusable UI components.
- `context`: shared application and shopping cart state.
- `services`: communication with the backend API.
- `types`: TypeScript models and interfaces.

## Order Lifecycle

The application implements an order lifecycle with explicit status transitions:

```text
CART
  |
  v
PENDING_PAYMENT
  |
  v
PAID
  |
  v
COMPLETED
```

Additional terminal states:
- `CANCELLED`: an order is manually cancelled.
- `EXPIRED`: an inactive shopping cart expires automatically.

The backend validates order ownership and status before allowing operations such as modifying items, checkout, and payment.

## Getting Started

### Prerequisites

- Java 21
- MySQL 8+
- Node.js and npm

### 1. Clone the repository

```bash
git clone https://github.com/snake-17/Pipsas.git
cd Pipsas
```

### 2. Configure the database

Create a MySQL database for the application.

Configure the following environment variables for the backend:

```env
DB_URL=jdbc:mysql://localhost:3306/pizzeria
DB_USERNAME=your_username
DB_PASSWORD=your_password
```

The backend reads these values from its Spring configuration.

### 3. Run the backend

```bash
cd backend
./gradlew bootRun
```

The API will be available at:

```text
http://localhost:8080
```

### 4. Run the frontend

Open another terminal:

```bash
cd frontend-picsas
npm install
```

Configure the frontend environment variable:

```env
VITE_API_URL=http://localhost:8080
```

Then start the development server:

```bash
npm run dev
```

### 5. API Documentation

Once the backend is running, access the Swagger UI:

```text
http://localhost:8080/swagger-ui/index.html
```

## Testing

Backend tests can be executed with:

```bash
cd backend
./gradlew test
```

Frontend validation:

```bash
cd frontend-picsas
npm run lint
npm run build
```

## Project Goals

This project was built to strengthen practical backend development skills, including:

- Designing and implementing REST APIs.
- Applying layered architecture and separation of concerns.
- Modeling relational data with JPA and Hibernate.
- Implementing authentication and authorization with Spring Security and JWT.
- Managing transactions and business rules.
- Writing database queries with Spring Data JPA.
- Connecting a frontend application to a backend API.
- Handling scheduled background tasks.

---

**Developer:** Alexis Rodriguez Cuatianquiz

**Repository:** [github.com/snake-17/Pipsas](https://github.com/snake-17/Pipsas)
