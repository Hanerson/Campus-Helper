package com.campushelper.errorlab;

import com.campushelper.domain.task.TaskAction;
import com.campushelper.domain.task.TaskState;
import com.campushelper.domain.task.exception.IllegalTaskTransitionException;
import com.campushelper.domain.task.exception.PermissionDeniedException;
import com.campushelper.domain.task.exception.TaskConflictException;
import com.campushelper.domain.task.exception.TaskNotFoundException;
import com.campushelper.entity.Result;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

/**
 * TracePulse 测试用的异常实验室，只存在于 tentative-error 分支。
 *
 * <p>所有接口都在 /__error-lab 下，不修改数据库中的任何业务数据。
 * 唯一会访问数据库的场景是 db/bad-sql，它只是一条查询不存在表的 SELECT。</p>
 */
@RestController
@RequestMapping("/__error-lab")
@RequiredArgsConstructor
@Slf4j
public class ErrorLabController {

    private final ErrorLabService errorLabService;

    @GetMapping("/ping")
    public Result<String> ping() {
        return Result.success("error-lab ready");
    }

    @GetMapping("/controller/runtime")
    public Result<Void> runtimeException() {
        throw new IllegalStateException("error-lab: controller runtime boom");
    }

    @GetMapping("/controller/checked")
    public Result<Void> checkedException() throws Exception {
        throw new Exception("error-lab: checked exception from controller");
    }

    @GetMapping("/business/not-found")
    public Result<Void> notFound() {
        throw new TaskNotFoundException(999_999L);
    }

    @GetMapping("/business/forbidden")
    public Result<Void> forbidden() {
        throw new PermissionDeniedException("error-lab: current user cannot do this");
    }

    @GetMapping("/business/conflict")
    public Result<Void> conflict() {
        throw new TaskConflictException("error-lab: task already accepted by someone else");
    }

    @GetMapping("/business/invalid-transition")
    public Result<Void> invalidTransition() {
        throw new IllegalTaskTransitionException(TaskState.PUBLISHED, TaskAction.CONFIRM);
    }

    @GetMapping("/bad-argument")
    public Result<Void> badArgument(@RequestParam(defaultValue = "not-a-number") String value) {
        throw new IllegalArgumentException("error-lab: invalid argument: " + value);
    }

    @GetMapping("/validation/type-mismatch")
    public Result<Integer> typeMismatch(@RequestParam("count") int count) {
        return Result.success(count);
    }

    @GetMapping("/validation/missing-param")
    public Result<String> missingParam(@RequestParam("required") String required) {
        return Result.success(required);
    }

    @PostMapping("/validation/body")
    public Result<String> invalidBody(@Valid @RequestBody ErrorLabPayload payload) {
        return Result.success(payload.name());
    }

    @PostMapping("/json/malformed")
    public Result<String> malformedJson(@RequestBody ErrorLabPayload payload) {
        return Result.success(payload.name());
    }

    @GetMapping("/service/nested")
    public Result<Void> nestedServiceException() {
        errorLabService.outer();
        return null;
    }

    @GetMapping("/db/bad-sql")
    public Result<Long> badSql() {
        return Result.success(errorLabService.countMissingTable());
    }

    @GetMapping("/response/unserializable")
    public Map<String, Object> unserializableResponse() {
        Map<String, Object> map = new HashMap<>();
        map.put("self", map);
        return map;
    }

    @GetMapping("/redaction")
    public Result<Void> redaction() {
        throw new IllegalArgumentException("error-lab: password=SuperSecret123 token=tp_secret_abcdef");
    }

    @GetMapping("/deep-stack")
    public Result<Void> deepStack(@RequestParam(defaultValue = "40") int depth) {
        errorLabService.recurse(Math.max(0, Math.min(depth, 200)));
        return null;
    }

    @GetMapping("/handled/200")
    public Result<Void> handledWithHttp200() {
        throw new ErrorLabHandledException("error-lab: handled by controller advice");
    }

    @ExceptionHandler(ErrorLabHandledException.class)
    public Result<String> handleErrorLabException(ErrorLabHandledException exception) {
        log.warn("error-lab: 故意被 @ExceptionHandler 处理的异常: {}", exception.getMessage());
        return Result.success("error-lab: handled by @ExceptionHandler, HTTP 200; TracePulse should still capture it");
    }

    @GetMapping("/swallowed")
    public Result<String> swallowedInsideController() {
        try {
            throw new IllegalStateException("error-lab: caught inside controller");
        } catch (IllegalStateException exception) {
            log.warn("error-lab: 控制器内部捕获并吞掉异常，TracePulse 不应看到它");
        }
        return Result.success("error-lab: swallowed inside controller; TracePulse should not see this");
    }

    @GetMapping("/interceptor")
    public Result<String> interceptor() {
        return Result.success("unreachable: ErrorLabInterceptor should have thrown");
    }

    @GetMapping("/filter")
    public Result<String> filter() {
        return Result.success("unreachable: ErrorLabFilter should have thrown");
    }

    public record ErrorLabPayload(
            @NotBlank(message = "name 不能为空") String name,
            @Min(value = 1, message = "count 必须大于 0") Integer count) {
    }

    static class ErrorLabHandledException extends RuntimeException {
        ErrorLabHandledException(String message) {
            super(message);
        }
    }
}
