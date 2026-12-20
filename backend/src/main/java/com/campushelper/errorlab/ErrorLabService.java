package com.campushelper.errorlab;

import com.campushelper.mapper.ErrorLabMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

/**
 * TracePulse 测试用的服务层异常场景。只存在于 tentative-error 分支。
 */
@Service
@RequiredArgsConstructor
public class ErrorLabService {

    private final ErrorLabMapper errorLabMapper;

    public void outer() {
        try {
            middle();
        } catch (RuntimeException cause) {
            throw new IllegalStateException("error-lab: outer layer wrapper", cause);
        }
    }

    private void middle() {
        try {
            inner();
        } catch (RuntimeException cause) {
            throw new IllegalStateException("error-lab: middle layer wrapper", cause);
        }
    }

    private void inner() {
        throw new IllegalArgumentException("error-lab: root cause at inner()");
    }

    public long countMissingTable() {
        return errorLabMapper.countMissingTable();
    }

    public void recurse(int depth) {
        if (depth <= 0) {
            throw new IllegalStateException("error-lab: deep stack bottom");
        }
        recurse(depth - 1);
    }
}
