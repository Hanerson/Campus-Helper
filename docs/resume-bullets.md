# Resume bullets (corrected to match the code)

Campus Helper — Campus Mutual-Aid Platform (Mar 2026 – Jun 2026)
Project Lead & Full-Stack Developer | Nanjing University

- Built a full-stack campus task marketplace with task posting/acceptance, two-way reviews, points, and notifications using Spring Boot 4.0.6, MyBatis, MySQL 8, Redis 7, and React 19.
- Prevented overselling and duplicate accepts under concurrency with a conditional `UPDATE ... WHERE version = ? AND completion_status = 0` plus a `(task_id, accepter_stu_id)` unique index, enforcing one active order per task.
- Reduced repeated task-list and leaderboard reads with Redis cache warming, annotation-based `@Cacheable` caching, TTL expiry plus event-driven eviction after commit, and composite indexes on `(completion_status, end_time, created_at)` and `(category, completion_status, created_at)`; the React task list pairs server-side pagination with 300 ms debounced search, category filters, and client-side sorting.
- Modeled the task lifecycle as an explicit state machine with JWT stateless auth, BCrypt, and a custom `@RequireRole` RBAC interceptor; offloaded notifications and points to a dedicated async thread pool with event-driven listeners.
