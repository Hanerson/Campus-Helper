package com.campushelper.service;

import com.campushelper.entity.Task;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * 列表场景的联系方式脱敏。
 *
 * <p>列表查询结果带有缓存，脱敏必须在缓存读取之后进行，且只能作用于副本，
 * 避免某个调用者的脱敏视图被写入缓存后服务给其他人。</p>
 */
@Service
public class TaskVisibilityService {

    /**
     * 对分页结果中的任务列表做脱敏，返回新的 Map（响应结构保持不变）。
     * 不修改传入的 Map，避免缓存返回的对象被就地改写。
     *
     * @param page         分页结果
     * @param viewerStuId  当前查看者学号
     * @return 脱敏后的分页结果
     */
    public Map<String, Object> maskPage(Map<String, Object> page, String viewerStuId) {
        if (page == null) {
            return null;
        }
        Map<String, Object> maskedPage = new LinkedHashMap<>(page);
        Object raw = page.get("list");
        if (raw instanceof List<?> list) {
            List<Task> masked = new ArrayList<>(list.size());
            for (Object item : list) {
                if (item instanceof Task task) {
                    masked.add(maskTask(task, viewerStuId));
                }
            }
            maskedPage.put("list", masked);
        }
        return maskedPage;
    }

    /**
     * 返回任务副本；只有发布者或接单人可以保留 contactInfo。
     *
     * @param task         原始任务
     * @param viewerStuId  当前查看者学号
     * @return 脱敏后的任务副本
     */
    public Task maskTask(Task task, String viewerStuId) {
        if (task == null) {
            return null;
        }
        Task copy = new Task();
        BeanUtils.copyProperties(task, copy);
        boolean owner = viewerStuId != null
                && (viewerStuId.equals(copy.getPublisherStuId())
                    || viewerStuId.equals(copy.getAccepterStuId()));
        if (!owner) {
            copy.setContactInfo(null);
        }
        return copy;
    }
}
