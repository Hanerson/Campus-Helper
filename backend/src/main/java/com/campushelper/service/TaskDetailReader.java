package com.campushelper.service;

import com.campushelper.entity.Task;
import com.campushelper.mapper.TaskAccepterMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class TaskDetailReader {

    private final TaskAccepterMapper taskAccepterMapper;

    @Cacheable(cacheNames = "taskDetail", key = "#id", unless = "#result == null")
    public Task getPublicDetail(Long id) {
        return taskAccepterMapper.getPublicById(id);
    }
}
