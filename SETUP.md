# Руководство по установке и настройке

## 📋 Требования к системе

### Frontend
- **Node.js**: 16.0.0 или выше
- **npm**: 8.0.0 или выше (или yarn 1.22.0+)
- **Браузер**: Chrome 90+, Firefox 88+, Safari 14+, Edge 90+

### Backend  
- **Java**: 17 или выше
- **Maven**: 3.8.0 или выше
- **PostgreSQL**: 14 или выше
- **Docker** (опционально): 20.10.0 или выше

## 🚀 Быстрый старт Frontend

### 1. Установка зависимостей

```bash
# Переход в директорию проекта
cd normative-documents-frontend

# Установка зависимостей
npm install

# Альтернативно с yarn
yarn install
```

### 2. Настройка переменных окружения

Создайте файл `.env` в корне проекта:

```env
# API Backend
REACT_APP_API_BASE_URL=http://localhost:8080/api

# Опциональные настройки для разработки
GENERATE_SOURCEMAP=true
BROWSER=chrome
FAST_REFRESH=true
```

### 3. Запуск в режиме разработки

```bash
npm start
```

Приложение будет доступно по адресу: http://localhost:3000

### 4. Сборка для продакшена

```bash
npm run build
```

Статические файлы будут созданы в папке `build/`

## 🛠️ Настройка Backend

### 1. Структура проекта Backend

```
backend/
├── src/
│   └── main/
│       ├── java/
│       │   └── com/company/documents/
│       │       ├── config/
│       │       ├── controller/
│       │       ├── dto/
│       │       ├── entity/
│       │       ├── repository/
│       │       ├── service/
│       │       └── DocumentsApplication.java
│       └── resources/
│           ├── db/changelog/
│           └── application.yml
├── pom.xml
└── README.md
```

### 2. Создание Spring Boot проекта

```xml
<!-- pom.xml -->
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>
    <parent>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-parent</artifactId>
        <version>2.7.14</version>
        <relativePath/>
    </parent>
    
    <groupId>com.company</groupId>
    <artifactId>documents-api</artifactId>
    <version>1.0.0</version>
    <name>Documents API</name>
    
    <properties>
        <java.version>17</java.version>
    </properties>
    
    <dependencies>
        <!-- Spring Boot Starters -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-web</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-data-jpa</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-security</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-validation</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-actuator</artifactId>
        </dependency>
        
        <!-- Database -->
        <dependency>
            <groupId>org.postgresql</groupId>
            <artifactId>postgresql</artifactId>
            <scope>runtime</scope>
        </dependency>
        <dependency>
            <groupId>org.liquibase</groupId>
            <artifactId>liquibase-core</artifactId>
        </dependency>
        
        <!-- Security -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-oauth2-resource-server</artifactId>
        </dependency>
        
        <!-- Testing -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-test</artifactId>
            <scope>test</scope>
        </dependency>
        <dependency>
            <groupId>org.testcontainers</groupId>
            <artifactId>postgresql</artifactId>
            <scope>test</scope>
        </dependency>
    </dependencies>
</project>
```

### 3. Настройка базы данных

#### Создание базы данных PostgreSQL

```sql
-- Создание пользователя
CREATE USER documents_user WITH PASSWORD 'documents_pass';

-- Создание базы данных
CREATE DATABASE documents_db OWNER documents_user;

-- Предоставление прав
GRANT ALL PRIVILEGES ON DATABASE documents_db TO documents_user;
```

#### application.yml

```yaml
server:
  port: 8080

spring:
  application:
    name: documents-api
    
  datasource:
    url: jdbc:postgresql://localhost:5432/documents_db
    username: documents_user
    password: documents_pass
    driver-class-name: org.postgresql.Driver
    
  jpa:
    hibernate:
      ddl-auto: validate
    show-sql: false
    properties:
      hibernate:
        dialect: org.hibernate.dialect.PostgreSQL14Dialect
        
  liquibase:
    change-log: classpath:db/changelog/db.changelog-master.xml
    
  servlet:
    multipart:
      max-file-size: 10MB
      max-request-size: 10MB

app:
  file:
    upload-path: ./uploads
    max-size: 10485760
    
  cors:
    allowed-origins: http://localhost:3000
```

### 4. Запуск Backend

```bash
# Переход в директорию backend
cd backend

# Сборка проекта
mvn clean package

# Запуск приложения
mvn spring-boot:run

# Или запуск jar файла
java -jar target/documents-api-1.0.0.jar
```

Backend будет доступен по адресу: http://localhost:8080

## 🐳 Запуск с Docker

### 1. Dockerfile для Frontend

```dockerfile
# Dockerfile.frontend
FROM node:16-alpine as build

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### 2. Dockerfile для Backend

```dockerfile
# Dockerfile.backend
FROM openjdk:17-jdk-slim

WORKDIR /app
COPY target/documents-api-1.0.0.jar app.jar

EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
```

### 3. docker-compose.yml

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:14
    environment:
      POSTGRES_DB: documents_db
      POSTGRES_USER: documents_user
      POSTGRES_PASSWORD: documents_pass
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    ports:
      - "8080:8080"
    environment:
      SPRING_DATASOURCE_URL: jdbc:postgresql://postgres:5432/documents_db
      SPRING_DATASOURCE_USERNAME: documents_user
      SPRING_DATASOURCE_PASSWORD: documents_pass
    depends_on:
      - postgres
    volumes:
      - ./uploads:/app/uploads

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    ports:
      - "3000:80"
    environment:
      REACT_APP_API_BASE_URL: http://localhost:8080/api

volumes:
  postgres_data:
```

### 4. Запуск через Docker Compose

```bash
# Запуск всех сервисов
docker-compose up -d

# Просмотр логов
docker-compose logs -f

# Остановка сервисов
docker-compose down
```

## 🔧 Дополнительные команды

### Полезные npm команды

```bash
# Запуск тестов
npm test

# Запуск тестов с покрытием
npm run test:coverage

# Линтинг кода
npm run lint

# Исправление ошибок линтинга
npm run lint:fix

# Проверка зависимостей на уязвимости
npm audit

# Исправление уязвимостей
npm audit fix
```

### Полезные Maven команды

```bash
# Запуск тестов
mvn test

# Запуск интеграционных тестов
mvn integration-test

# Проверка зависимостей на уязвимости
mvn dependency:check

# Генерация отчета о покрытии
mvn jacoco:report

# Проверка стиля кода
mvn checkstyle:check
```

## 🔍 Отладка и диагностика

### Frontend

```bash
# Анализ размера бандла
npm run build
npx serve -s build

# Анализ производительности
npm install --save-dev webpack-bundle-analyzer
npm run build
npx webpack-bundle-analyzer build/static/js/*.js
```

### Backend

```bash
# Проверка health endpoints
curl http://localhost:8080/actuator/health

# Проверка метрик
curl http://localhost:8080/actuator/metrics

# Проверка логов
tail -f logs/documents-api.log
```

## 🚨 Устранение проблем

### Частые проблемы Frontend

1. **Ошибка CORS**
   ```
   Решение: Проверьте настройки CORS в backend
   ```

2. **Ошибка подключения к API**
   ```
   Решение: Убедитесь что backend запущен на правильном порту
   ```

3. **Ошибки сборки**
   ```bash
   # Очистка кэша
   npm start -- --reset-cache
   
   # Переустановка зависимостей
   rm -rf node_modules package-lock.json
   npm install
   ```

### Частые проблемы Backend

1. **Ошибка подключения к БД**
   ```
   Решение: Проверьте настройки подключения в application.yml
   ```

2. **Ошибки миграции Liquibase**
   ```bash
   # Очистка БД и повторная миграция
   mvn liquibase:dropAll
   mvn spring-boot:run
   ```

3. **Ошибки загрузки файлов**
   ```
   Решение: Проверьте права на директорию uploads
   ```

## 📚 Дополнительные ресурсы

- [Документация React](https://reactjs.org/docs/)
- [Документация Spring Boot](https://spring.io/projects/spring-boot)
- [Документация PostgreSQL](https://www.postgresql.org/docs/)
- [Backend API Documentation](./Backend_Documentation.md)

## 📞 Поддержка

По вопросам установки и настройки обращайтесь к команде разработки.