# Документация для Backend разработчика
## Система управления нормативными документами ИЦ

### Содержание
1. [Обзор системы](#обзор-системы)
2. [Архитектура API](#архитектура-api)
3. [Модель данных](#модель-данных)
4. [REST API Endpoints](#rest-api-endpoints)
5. [Структура Spring Boot проекта](#структура-spring-boot-проекта)
6. [Безопасность](#безопасность)
7. [Файловое хранилище](#файловое-хранилище)
8. [Валидация данных](#валидация-данных)
9. [Обработка ошибок](#обработка-ошибок)
10. [Настройки и конфигурация](#настройки-и-конфигурация)

---

## Обзор системы

Система управления нормативными документами ИЦ предназначена для:
- Создания и управления нормативными документами
- Ведения реестра распоряжений и решений ИЦ
- Отслеживания статуса документов
- Организации документооборота между подразделениями
- Аннулирования и замены документов

### Ключевые функции:
- CRUD операции с документами
- Загрузка и хранение PDF файлов
- Поиск и фильтрация документов
- Управление жизненным циклом документов
- Система уведомлений для подразделений

---

## Архитектура API

### Технологический стек
- **Framework**: Spring Boot 2.7+
- **Database**: PostgreSQL 14+
- **ORM**: Spring Data JPA + Hibernate
- **Security**: Spring Security
- **File Storage**: Local filesystem / S3
- **Documentation**: OpenAPI 3.0 (Swagger)
- **Testing**: JUnit 5, TestContainers

### Структура пакетов
```
com.company.documents
├── config/          # Конфигурация
├── controller/      # REST контроллеры
├── dto/             # Data Transfer Objects
├── entity/          # JPA сущности
├── exception/       # Обработка исключений
├── repository/      # Spring Data репозитории
├── service/         # Бизнес-логика
├── util/            # Утилитарные классы
└── validation/      # Кастомная валидация
```

---

## Модель данных

### Основная сущность: Document

```java
@Entity
@Table(name = "documents")
public class Document {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "document_name", nullable = false, length = 500)
    private String documentName;
    
    @Column(name = "registration_number", nullable = false, unique = true, length = 50)
    private String registrationNumber;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "document_type", nullable = false)
    private DocumentType documentType;
    
    @Column(name = "project", length = 100)
    private String project;
    
    @Column(name = "copy_number")
    private Integer copyNumber;
    
    @Column(name = "created_date", nullable = false)
    private LocalDate createdDate;
    
    @Column(name = "issuing_departments", nullable = false, length = 500)
    private String issuingDepartments;
    
    @Column(name = "related_departments", nullable = false, length = 500)
    private String relatedDepartments;
    
    @Column(name = "document_theme", nullable = false, length = 200)
    private String documentTheme;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private DocumentStatus status;
    
    @Column(name = "development_number", length = 50)
    private String developmentNumber;
    
    @Column(name = "file_path", length = 500)
    private String filePath;
    
    @Column(name = "file_name", length = 255)
    private String fileName;
    
    @Column(name = "file_size")
    private Long fileSize;
    
    @Column(name = "distribute_to_departments")
    private Boolean distributeToRelatedDepartments;
    
    @CreationTimestamp
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    @Column(name = "created_by", length = 100)
    private String createdBy;
    
    // Геттеры и сеттеры
}
```

### Перечисления

```java
public enum DocumentType {
    ORDER("Распоряжение"),
    DECISION("Решение"),
    REGULATION("Положение"),
    INSTRUCTION("Инструкция"),
    MEMO("Служебная записка"),
    PROTOCOL("Протокол");
    
    private final String displayName;
    
    DocumentType(String displayName) {
        this.displayName = displayName;
    }
    
    public String getDisplayName() {
        return displayName;
    }
}

public enum DocumentStatus {
    DRAFT("Проект"),
    ACTIVE("Действующий"),
    CANCELLED("Аннулирован");
    
    private final String displayName;
    
    DocumentStatus(String displayName) {
        this.displayName = displayName;
    }
    
    public String getDisplayName() {
        return displayName;
    }
}
```

### Сущность для аннулирования: DocumentCancellation

```java
@Entity
@Table(name = "document_cancellations")
public class DocumentCancellation {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "document_id", nullable = false)
    private Document document;
    
    @Column(name = "cancel_reason", nullable = false, length = 500)
    private String cancelReason;
    
    @Column(name = "development_number", length = 50)
    private String developmentNumber;
    
    @Column(name = "development_deadline")
    private LocalDate developmentDeadline;
    
    @Column(name = "notes", length = 1000)
    private String notes;
    
    @Column(name = "new_file_path", length = 500)
    private String newFilePath;
    
    @Column(name = "new_file_name", length = 255)
    private String newFileName;
    
    @CreationTimestamp
    @Column(name = "cancelled_at")
    private LocalDateTime cancelledAt;
    
    @Column(name = "cancelled_by", length = 100)
    private String cancelledBy;
    
    // Геттеры и сеттеры
}
```

---

## REST API Endpoints

### 1. Управление документами

#### GET /api/documents
Получение списка документов с возможностью фильтрации

**Параметры запроса:**
```
?page=0&size=20&sort=createdDate,desc
&documentType=ORDER
&department=КБ ИЦ
&status=ACTIVE
&dateFrom=2025-01-01
&dateTo=2025-12-31
&q=search_term
```

**Ответ:**
```json
{
  "content": [
    {
      "id": 1,
      "documentName": "О назначении в ОСПС КБ ответственных...",
      "registrationNumber": "ИЦ-2122",
      "documentType": "ORDER",
      "project": "МС-21",
      "copyNumber": 1,
      "createdDate": "2025-07-14",
      "issuingDepartments": "КБ ИЦ, Отдел массово-инерционных расчетов",
      "relatedDepartments": "ОСПС КБ",
      "documentTheme": "#РКД, #весовой контроль",
      "status": "ACTIVE",
      "developmentNumber": null,
      "fileName": "document_1.pdf",
      "fileSize": 2048576,
      "createdAt": "2025-01-15T10:30:00",
      "createdBy": "ivanov@company.com"
    }
  ],
  "pageable": {
    "sort": {
      "sorted": true,
      "unsorted": false,
      "empty": false
    },
    "pageNumber": 0,
    "pageSize": 20
  },
  "totalElements": 150,
  "totalPages": 8,
  "last": false,
  "first": true
}
```

#### GET /api/documents/{id}
Получение документа по ID

**Ответ:**
```json
{
  "id": 1,
  "documentName": "О назначении в ОСПС КБ ответственных...",
  "registrationNumber": "ИЦ-2122",
  "documentType": "ORDER",
  "project": "МС-21",
  "copyNumber": 1,
  "createdDate": "2025-07-14",
  "issuingDepartments": "КБ ИЦ, Отдел массово-инерционных расчетов",
  "relatedDepartments": "ОСПС КБ",
  "documentTheme": "#РКД, #весовой контроль",
  "status": "ACTIVE",
  "developmentNumber": null,
  "fileName": "document_1.pdf",
  "fileSize": 2048576,
  "distributeToRelatedDepartments": true,
  "createdAt": "2025-01-15T10:30:00",
  "updatedAt": "2025-01-15T10:30:00",
  "createdBy": "ivanov@company.com"
}
```

#### POST /api/documents
Создание нового документа

**Content-Type:** `multipart/form-data`

**Параметры:**
- `documentType` (String, required)
- `documentName` (String, required)
- `registrationNumber` (String, required)
- `createdDate` (String, required, format: yyyy-MM-dd)
- `issuingDepartments` (String, required)
- `relatedDepartments` (String, required)
- `documentTheme` (String, required)
- `project` (String, optional)
- `distributeToRelatedDepartments` (Boolean, optional)
- `file` (MultipartFile, required, PDF only)

**Ответ:** HTTP 201 Created
```json
{
  "id": 123,
  "documentName": "Новый документ",
  "registrationNumber": "ИЦ-2125",
  "status": "ACTIVE",
  "fileName": "new_document.pdf",
  "createdAt": "2025-01-15T14:20:00"
}
```

#### PUT /api/documents/{id}
Обновление документа

**Content-Type:** `multipart/form-data`

Аналогичные параметры как при создании, файл опционален.

#### DELETE /api/documents/{id}
Удаление документа

**Ответ:** HTTP 204 No Content

#### GET /api/documents/{id}/download
Скачивание файла документа

**Ответ:** Файл PDF с соответствующими заголовками

### 2. Аннулирование документов

#### POST /api/documents/cancel
Аннулирование документа

**Content-Type:** `multipart/form-data`

**Параметры:**
- `documentId` (Long, required)
- `cancelReason` (String, required)
- `developmentNumber` (String, optional)
- `developmentDeadline` (String, optional, format: yyyy-MM-dd)
- `notes` (String, optional)
- `newFile` (MultipartFile, optional, PDF only)

### 3. Справочные данные

#### GET /api/departments
Получение списка подразделений

**Ответ:**
```json
[
  "КБ ИЦ",
  "Отдел массово-инерционных расчетов",
  "ОСПС КБ",
  "Конструкторский отдел",
  "Технологический отдел"
]
```

#### GET /api/document-types
Получение типов документов

**Ответ:**
```json
[
  {
    "value": "ORDER",
    "label": "Распоряжение"
  },
  {
    "value": "DECISION",
    "label": "Решение"
  }
]
```

#### GET /api/documents/stats
Получение статистики документов

**Ответ:**
```json
{
  "total": 150,
  "active": 120,
  "cancelled": 20,
  "draft": 10,
  "byType": {
    "ORDER": 80,
    "DECISION": 40,
    "REGULATION": 30
  },
  "byDepartment": {
    "КБ ИЦ": 100,
    "ОСПС КБ": 50
  }
}
```

---

## Структура Spring Boot проекта

### 1. Controller Layer

```java
@RestController
@RequestMapping("/api/documents")
@CrossOrigin(origins = "http://localhost:3000")
@Validated
public class DocumentController {
    
    private final DocumentService documentService;
    
    public DocumentController(DocumentService documentService) {
        this.documentService = documentService;
    }
    
    @GetMapping
    public ResponseEntity<Page<DocumentDto>> getDocuments(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "createdDate,desc") String[] sort,
            @RequestParam(required = false) DocumentType documentType,
            @RequestParam(required = false) String department,
            @RequestParam(required = false) DocumentStatus status,
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate dateFrom,
            @RequestParam(required = false) @DateTimeFormat(pattern = "yyyy-MM-dd") LocalDate dateTo,
            @RequestParam(required = false) String q) {
        
        DocumentFilter filter = DocumentFilter.builder()
            .documentType(documentType)
            .department(department)
            .status(status)
            .dateFrom(dateFrom)
            .dateTo(dateTo)
            .searchQuery(q)
            .build();
            
        Pageable pageable = PageRequest.of(page, size, createSort(sort));
        Page<DocumentDto> documents = documentService.getDocuments(filter, pageable);
        
        return ResponseEntity.ok(documents);
    }
    
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<DocumentDto> createDocument(
            @Valid @ModelAttribute CreateDocumentRequest request,
            @RequestParam("file") MultipartFile file) {
        
        DocumentDto document = documentService.createDocument(request, file);
        return ResponseEntity.status(HttpStatus.CREATED).body(document);
    }
    
    @GetMapping("/{id}/download")
    public ResponseEntity<Resource> downloadDocument(@PathVariable Long id) {
        FileDownloadResponse fileResponse = documentService.downloadDocument(id);
        
        return ResponseEntity.ok()
            .contentType(MediaType.APPLICATION_PDF)
            .header(HttpHeaders.CONTENT_DISPOSITION, 
                   "attachment; filename=\"" + fileResponse.getFileName() + "\"")
            .body(fileResponse.getResource());
    }
    
    // Другие методы...
}
```

### 2. Service Layer

```java
@Service
@Transactional
public class DocumentService {
    
    private final DocumentRepository documentRepository;
    private final DocumentCancellationRepository cancellationRepository;
    private final FileStorageService fileStorageService;
    private final DocumentMapper documentMapper;
    private final NotificationService notificationService;
    
    public DocumentService(DocumentRepository documentRepository,
                          DocumentCancellationRepository cancellationRepository,
                          FileStorageService fileStorageService,
                          DocumentMapper documentMapper,
                          NotificationService notificationService) {
        this.documentRepository = documentRepository;
        this.cancellationRepository = cancellationRepository;
        this.fileStorageService = fileStorageService;
        this.documentMapper = documentMapper;
        this.notificationService = notificationService;
    }
    
    @Transactional(readOnly = true)
    public Page<DocumentDto> getDocuments(DocumentFilter filter, Pageable pageable) {
        Specification<Document> spec = DocumentSpecification.withFilter(filter);
        Page<Document> documents = documentRepository.findAll(spec, pageable);
        return documents.map(documentMapper::toDto);
    }
    
    public DocumentDto createDocument(CreateDocumentRequest request, MultipartFile file) {
        validateDocumentRequest(request, file);
        
        // Сохранение файла
        String filePath = fileStorageService.saveFile(file);
        
        // Создание сущности
        Document document = documentMapper.toEntity(request);
        document.setFilePath(filePath);
        document.setFileName(file.getOriginalFilename());
        document.setFileSize(file.getSize());
        document.setStatus(DocumentStatus.ACTIVE);
        document.setCreatedBy(getCurrentUser());
        
        Document saved = documentRepository.save(document);
        
        // Отправка уведомлений
        if (Boolean.TRUE.equals(request.getDistributeToRelatedDepartments())) {
            notificationService.notifyDepartments(saved);
        }
        
        return documentMapper.toDto(saved);
    }
    
    public void cancelDocument(CancelDocumentRequest request, MultipartFile newFile) {
        Document document = documentRepository.findById(request.getDocumentId())
            .orElseThrow(() -> new DocumentNotFoundException(request.getDocumentId()));
            
        if (document.getStatus() == DocumentStatus.CANCELLED) {
            throw new DocumentAlreadyCancelledException(document.getId());
        }
        
        // Создание записи об аннулировании
        DocumentCancellation cancellation = new DocumentCancellation();
        cancellation.setDocument(document);
        cancellation.setCancelReason(request.getCancelReason());
        cancellation.setDevelopmentNumber(request.getDevelopmentNumber());
        cancellation.setDevelopmentDeadline(request.getDevelopmentDeadline());
        cancellation.setNotes(request.getNotes());
        cancellation.setCancelledBy(getCurrentUser());
        
        // Сохранение нового файла, если есть
        if (newFile != null && !newFile.isEmpty()) {
            String newFilePath = fileStorageService.saveFile(newFile);
            cancellation.setNewFilePath(newFilePath);
            cancellation.setNewFileName(newFile.getOriginalFilename());
        }
        
        cancellationRepository.save(cancellation);
        
        // Обновление статуса документа
        document.setStatus(DocumentStatus.CANCELLED);
        document.setDevelopmentNumber(request.getDevelopmentNumber());
        documentRepository.save(document);
        
        // Уведомления об аннулировании
        notificationService.notifyDocumentCancellation(document, cancellation);
    }
    
    private String getCurrentUser() {
        // Получение текущего пользователя из Security Context
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return auth != null ? auth.getName() : "system";
    }
    
    // Другие методы...
}
```

### 3. Repository Layer

```java
@Repository
public interface DocumentRepository extends JpaRepository<Document, Long>, JpaSpecificationExecutor<Document> {
    
    @Query("SELECT COUNT(d) FROM Document d WHERE d.status = :status")
    long countByStatus(@Param("status") DocumentStatus status);
    
    @Query("SELECT d.documentType, COUNT(d) FROM Document d GROUP BY d.documentType")
    List<Object[]> countByDocumentType();
    
    List<Document> findByRelatedDepartmentsContainingAndStatus(String department, DocumentStatus status);
    
    boolean existsByRegistrationNumber(String registrationNumber);
    
    @Query("SELECT d FROM Document d WHERE d.createdDate BETWEEN :startDate AND :endDate")
    List<Document> findByDateRange(@Param("startDate") LocalDate startDate, 
                                   @Param("endDate") LocalDate endDate);
}
```

### 4. Specification для сложных запросов

```java
public class DocumentSpecification {
    
    public static Specification<Document> withFilter(DocumentFilter filter) {
        return (root, query, criteriaBuilder) -> {
            List<Predicate> predicates = new ArrayList<>();
            
            if (filter.getDocumentType() != null) {
                predicates.add(criteriaBuilder.equal(root.get("documentType"), filter.getDocumentType()));
            }
            
            if (StringUtils.hasText(filter.getDepartment())) {
                predicates.add(criteriaBuilder.or(
                    criteriaBuilder.like(root.get("issuingDepartments"), "%" + filter.getDepartment() + "%"),
                    criteriaBuilder.like(root.get("relatedDepartments"), "%" + filter.getDepartment() + "%")
                ));
            }
            
            if (filter.getStatus() != null) {
                predicates.add(criteriaBuilder.equal(root.get("status"), filter.getStatus()));
            }
            
            if (filter.getDateFrom() != null) {
                predicates.add(criteriaBuilder.greaterThanOrEqualTo(root.get("createdDate"), filter.getDateFrom()));
            }
            
            if (filter.getDateTo() != null) {
                predicates.add(criteriaBuilder.lessThanOrEqualTo(root.get("createdDate"), filter.getDateTo()));
            }
            
            if (StringUtils.hasText(filter.getSearchQuery())) {
                String searchPattern = "%" + filter.getSearchQuery().toLowerCase() + "%";
                predicates.add(criteriaBuilder.or(
                    criteriaBuilder.like(criteriaBuilder.lower(root.get("documentName")), searchPattern),
                    criteriaBuilder.like(criteriaBuilder.lower(root.get("registrationNumber")), searchPattern),
                    criteriaBuilder.like(criteriaBuilder.lower(root.get("documentTheme")), searchPattern)
                ));
            }
            
            return criteriaBuilder.and(predicates.toArray(new Predicate[0]));
        };
    }
}
```

---

## Безопасность

### 1. Spring Security Configuration

```java
@Configuration
@EnableWebSecurity
@EnableGlobalMethodSecurity(prePostEnabled = true)
public class SecurityConfig {
    
    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .cors().and()
            .csrf().disable()
            .authorizeHttpRequests(authz -> authz
                .requestMatchers("/api/documents/**").hasRole("USER")
                .requestMatchers("/api/admin/**").hasRole("ADMIN")
                .requestMatchers("/actuator/health").permitAll()
                .anyRequest().authenticated()
            )
            .oauth2ResourceServer(oauth2 -> oauth2
                .jwt(jwt -> jwt.jwtDecoder(jwtDecoder()))
            );
            
        return http.build();
    }
    
    @Bean
    public JwtDecoder jwtDecoder() {
        return JwtDecoders.fromIssuerLocation("https://your-auth-server.com");
    }
}
```

### 2. Авторизация на уровне методов

```java
@Service
public class DocumentService {
    
    @PreAuthorize("hasPermission(#id, 'Document', 'READ')")
    public DocumentDto getDocument(Long id) {
        // реализация
    }
    
    @PreAuthorize("hasRole('DOCUMENT_CREATOR')")
    public DocumentDto createDocument(CreateDocumentRequest request, MultipartFile file) {
        // реализация
    }
    
    @PreAuthorize("hasRole('DOCUMENT_CANCELLER') or @documentService.isOwner(#request.documentId)")
    public void cancelDocument(CancelDocumentRequest request, MultipartFile newFile) {
        // реализация
    }
}
```

---

## Файловое хранилище

### 1. FileStorageService

```java
@Service
public class FileStorageService {
    
    private final String uploadPath;
    private final long maxFileSize;
    
    public FileStorageService(@Value("${app.file.upload-path}") String uploadPath,
                             @Value("${app.file.max-size:10485760}") long maxFileSize) {
        this.uploadPath = uploadPath;
        this.maxFileSize = maxFileSize;
        createUploadDirectory();
    }
    
    public String saveFile(MultipartFile file) {
        validateFile(file);
        
        String fileName = generateUniqueFileName(file.getOriginalFilename());
        Path targetPath = Paths.get(uploadPath, fileName);
        
        try {
            Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);
            return fileName;
        } catch (IOException e) {
            throw new FileStorageException("Не удалось сохранить файл: " + fileName, e);
        }
    }
    
    public Resource loadFileAsResource(String fileName) {
        try {
            Path filePath = Paths.get(uploadPath, fileName);
            Resource resource = new UrlResource(filePath.toUri());
            
            if (resource.exists() && resource.isReadable()) {
                return resource;
            } else {
                throw new FileNotFoundException("Файл не найден: " + fileName);
            }
        } catch (MalformedURLException e) {
            throw new FileNotFoundException("Файл не найден: " + fileName);
        }
    }
    
    public void deleteFile(String fileName) {
        try {
            Path filePath = Paths.get(uploadPath, fileName);
            Files.deleteIfExists(filePath);
        } catch (IOException e) {
            log.error("Не удалось удалить файл: " + fileName, e);
        }
    }
    
    private void validateFile(MultipartFile file) {
        if (file.isEmpty()) {
            throw new InvalidFileException("Файл пустой");
        }
        
        if (file.getSize() > maxFileSize) {
            throw new InvalidFileException("Размер файла превышает максимально допустимый");
        }
        
        String contentType = file.getContentType();
        if (!"application/pdf".equals(contentType)) {
            throw new InvalidFileException("Поддерживаются только PDF файлы");
        }
    }
    
    private String generateUniqueFileName(String originalFileName) {
        String extension = getFileExtension(originalFileName);
        return UUID.randomUUID().toString() + "." + extension;
    }
    
    private void createUploadDirectory() {
        try {
            Files.createDirectories(Paths.get(uploadPath));
        } catch (IOException e) {
            throw new FileStorageException("Не удалось создать директорию для загрузки файлов", e);
        }
    }
}
```

---

## Валидация данных

### 1. DTO с валидацией

```java
public class CreateDocumentRequest {
    
    @NotNull(message = "Тип документа обязателен")
    private DocumentType documentType;
    
    @NotBlank(message = "Наименование документа обязательно")
    @Size(max = 500, message = "Наименование документа не должно превышать 500 символов")
    private String documentName;
    
    @NotBlank(message = "Регистрационный номер обязателен")
    @Pattern(regexp = "^[А-Я]{2}-\\d{4}$", message = "Регистрационный номер должен соответствовать формату: ИЦ-XXXX")
    private String registrationNumber;
    
    @NotNull(message = "Дата введения документа обязательна")
    @PastOrPresent(message = "Дата введения не может быть в будущем")
    private LocalDate createdDate;
    
    @NotBlank(message = "Выпускаемые подразделения обязательны")
    private String issuingDepartments;
    
    @NotBlank(message = "Связанные подразделения обязательны")
    private String relatedDepartments;
    
    @NotBlank(message = "Тематика документа обязательна")
    private String documentTheme;
    
    @Size(max = 100, message = "Название проекта не должно превышать 100 символов")
    private String project;
    
    private Boolean distributeToRelatedDepartments = false;
    
    // Геттеры и сеттеры
}
```

### 2. Кастомная валидация

```java
@Target({ElementType.FIELD})
@Retention(RetentionPolicy.RUNTIME)
@Constraint(validatedBy = UniqueRegistrationNumberValidator.class)
@Documented
public @interface UniqueRegistrationNumber {
    String message() default "Регистрационный номер уже существует";
    Class<?>[] groups() default {};
    Class<? extends Payload>[] payload() default {};
}

@Component
public class UniqueRegistrationNumberValidator implements ConstraintValidator<UniqueRegistrationNumber, String> {
    
    private final DocumentRepository documentRepository;
    
    public UniqueRegistrationNumberValidator(DocumentRepository documentRepository) {
        this.documentRepository = documentRepository;
    }
    
    @Override
    public boolean isValid(String value, ConstraintValidatorContext context) {
        if (value == null || value.trim().isEmpty()) {
            return true; // Оставляем проверку на пустоту другим валидаторам
        }
        
        return !documentRepository.existsByRegistrationNumber(value);
    }
}
```

---

## Обработка ошибок

### 1. Глобальный обработчик исключений

```java
@RestControllerAdvice
public class GlobalExceptionHandler {
    
    @ExceptionHandler(DocumentNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleDocumentNotFound(DocumentNotFoundException ex) {
        ErrorResponse error = ErrorResponse.builder()
            .code("DOCUMENT_NOT_FOUND")
            .message(ex.getMessage())
            .timestamp(LocalDateTime.now())
            .build();
            
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
    }
    
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponse> handleValidationErrors(MethodArgumentNotValidException ex) {
        Map<String, String> fieldErrors = ex.getBindingResult()
            .getFieldErrors()
            .stream()
            .collect(Collectors.toMap(
                FieldError::getField,
                FieldError::getDefaultMessage,
                (existing, replacement) -> existing
            ));
            
        ErrorResponse error = ErrorResponse.builder()
            .code("VALIDATION_ERROR")
            .message("Ошибки валидации")
            .fieldErrors(fieldErrors)
            .timestamp(LocalDateTime.now())
            .build();
            
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
    }
    
    @ExceptionHandler(FileStorageException.class)
    public ResponseEntity<ErrorResponse> handleFileStorageError(FileStorageException ex) {
        ErrorResponse error = ErrorResponse.builder()
            .code("FILE_STORAGE_ERROR")
            .message(ex.getMessage())
            .timestamp(LocalDateTime.now())
            .build();
            
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
    }
    
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleGenericError(Exception ex) {
        log.error("Неожиданная ошибка", ex);
        
        ErrorResponse error = ErrorResponse.builder()
            .code("INTERNAL_ERROR")
            .message("Внутренняя ошибка сервера")
            .timestamp(LocalDateTime.now())
            .build();
            
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
    }
}

@Data
@Builder
public class ErrorResponse {
    private String code;
    private String message;
    private Map<String, String> fieldErrors;
    private LocalDateTime timestamp;
}
```

### 2. Кастомные исключения

```java
public class DocumentNotFoundException extends RuntimeException {
    public DocumentNotFoundException(Long id) {
        super("Документ с ID " + id + " не найден");
    }
}

public class DocumentAlreadyCancelledException extends RuntimeException {
    public DocumentAlreadyCancelledException(Long id) {
        super("Документ с ID " + id + " уже аннулирован");
    }
}

public class FileStorageException extends RuntimeException {
    public FileStorageException(String message, Throwable cause) {
        super(message, cause);
    }
}

public class InvalidFileException extends RuntimeException {
    public InvalidFileException(String message) {
        super(message);
    }
}
```

---

## Настройки и конфигурация

### 1. application.yml

```yaml
server:
  port: 8080
  servlet:
    context-path: /api

spring:
  application:
    name: normative-documents-api
    
  datasource:
    url: jdbc:postgresql://localhost:5432/documents_db
    username: ${DB_USERNAME:documents_user}
    password: ${DB_PASSWORD:documents_pass}
    driver-class-name: org.postgresql.Driver
    hikari:
      maximum-pool-size: 20
      minimum-idle: 5
      connection-timeout: 30000
      
  jpa:
    hibernate:
      ddl-auto: validate
    show-sql: false
    properties:
      hibernate:
        dialect: org.hibernate.dialect.PostgreSQL14Dialect
        format_sql: true
        
  liquibase:
    change-log: classpath:db/changelog/db.changelog-master.xml
    
  servlet:
    multipart:
      max-file-size: 10MB
      max-request-size: 10MB
      
  security:
    oauth2:
      resourceserver:
        jwt:
          issuer-uri: ${JWT_ISSUER_URI:https://auth-server.company.com}

# Настройки приложения
app:
  file:
    upload-path: ${FILE_UPLOAD_PATH:/var/uploads/documents}
    max-size: 10485760 # 10MB
    allowed-types: application/pdf
    
  notification:
    email:
      enabled: true
      template-path: classpath:email-templates/
      
  cors:
    allowed-origins: ${CORS_ALLOWED_ORIGINS:http://localhost:3000}
    allowed-methods: GET,POST,PUT,DELETE,OPTIONS
    allowed-headers: "*"
    
# Логирование
logging:
  level:
    com.company.documents: DEBUG
    org.springframework.security: DEBUG
  pattern:
    console: "%d{yyyy-MM-dd HH:mm:ss} - %msg%n"
    file: "%d{yyyy-MM-dd HH:mm:ss} [%thread] %-5level %logger{36} - %msg%n"
  file:
    name: logs/documents-api.log

# Мониторинг
management:
  endpoints:
    web:
      exposure:
        include: health,info,metrics
  endpoint:
    health:
      show-details: when-authorized
```

### 2. Миграции Liquibase

```xml
<!-- db/changelog/db.changelog-master.xml -->
<?xml version="1.0" encoding="UTF-8"?>
<databaseChangeLog
    xmlns="http://www.liquibase.org/xml/ns/dbchangelog"
    xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
    xsi:schemaLocation="http://www.liquibase.org/xml/ns/dbchangelog
    http://www.liquibase.org/xml/ns/dbchangelog/dbchangelog-4.3.xsd">

    <include file="db/changelog/v1.0/create-documents-table.xml"/>
    <include file="db/changelog/v1.0/create-cancellations-table.xml"/>
    <include file="db/changelog/v1.0/create-indexes.xml"/>
    
</databaseChangeLog>
```

```xml
<!-- db/changelog/v1.0/create-documents-table.xml -->
<databaseChangeLog xmlns="http://www.liquibase.org/xml/ns/dbchangelog"
                   xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
                   xsi:schemaLocation="http://www.liquibase.org/xml/ns/dbchangelog
                   http://www.liquibase.org/xml/ns/dbchangelog/dbchangelog-4.3.xsd">

    <changeSet id="1" author="developer">
        <createTable tableName="documents">
            <column name="id" type="BIGSERIAL">
                <constraints primaryKey="true" nullable="false"/>
            </column>
            <column name="document_name" type="VARCHAR(500)">
                <constraints nullable="false"/>
            </column>
            <column name="registration_number" type="VARCHAR(50)">
                <constraints nullable="false" unique="true"/>
            </column>
            <column name="document_type" type="VARCHAR(20)">
                <constraints nullable="false"/>
            </column>
            <column name="project" type="VARCHAR(100)"/>
            <column name="copy_number" type="INTEGER"/>
            <column name="created_date" type="DATE">
                <constraints nullable="false"/>
            </column>
            <column name="issuing_departments" type="VARCHAR(500)">
                <constraints nullable="false"/>
            </column>
            <column name="related_departments" type="VARCHAR(500)">
                <constraints nullable="false"/>
            </column>
            <column name="document_theme" type="VARCHAR(200)">
                <constraints nullable="false"/>
            </column>
            <column name="status" type="VARCHAR(20)">
                <constraints nullable="false"/>
            </column>
            <column name="development_number" type="VARCHAR(50)"/>
            <column name="file_path" type="VARCHAR(500)"/>
            <column name="file_name" type="VARCHAR(255)"/>
            <column name="file_size" type="BIGINT"/>
            <column name="distribute_to_departments" type="BOOLEAN" defaultValue="false"/>
            <column name="created_at" type="TIMESTAMP" defaultValue="CURRENT_TIMESTAMP">
                <constraints nullable="false"/>
            </column>
            <column name="updated_at" type="TIMESTAMP" defaultValue="CURRENT_TIMESTAMP">
                <constraints nullable="false"/>
            </column>
            <column name="created_by" type="VARCHAR(100)"/>
        </createTable>
    </changeSet>
    
</databaseChangeLog>
```

---

## Заключение

Данная документация описывает полную архитектуру backend части системы управления нормативными документами ИЦ. 

### Следующие шаги для разработки:

1. **Настройка проекта:**
   - Создание Spring Boot проекта с указанными зависимостями
   - Настройка базы данных PostgreSQL
   - Конфигурация Liquibase для миграций

2. **Реализация основного функционала:**
   - Создание JPA сущностей
   - Реализация репозиториев
   - Разработка сервисного слоя
   - Создание REST контроллеров

3. **Безопасность:**
   - Интеграция с системой аутентификации
   - Настройка авторизации
   - Защита файлового хранилища

4. **Тестирование:**
   - Unit тесты для сервисов
   - Integration тесты для API
   - Тесты безопасности

5. **Мониторинг и логирование:**
   - Настройка Actuator
   - Интеграция с системой мониторинга
   - Настройка алертов

Весь код должен следовать принципам SOLID и использовать современные практики Spring Boot разработки.