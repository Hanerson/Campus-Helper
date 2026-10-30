package com.campushelper.storage;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Component;

import java.util.Collections;
import java.util.List;

/**
 * 校验任务 images 字段中提交的图片地址归属。
 *
 * <p>规则：以 {@code /media/} 开头的地址必须位于
 * {@code /media/tasks/<当前用户学号>/} 下；其余地址（如种子资源
 * {@code /images/seed.jpg} 或 http(s) 外链）原样放行。</p>
 */
@Component
public class ImageOwnershipValidator {

    private static final String INVALID_MESSAGE = "图片地址无效，请重新上传";

    private final ObjectMapper objectMapper = new ObjectMapper();

    /**
     * 校验并返回图片地址列表。
     *
     * @param imagesJson 图片 JSON 数组字符串
     * @param ownerStuId 当前用户学号
     * @return 解析后的图片地址列表
     * @throws IllegalArgumentException 存在非法地址或 JSON 无法解析
     */
    public List<String> validate(String imagesJson, String ownerStuId) {
        if (imagesJson == null || imagesJson.isBlank()) {
            return Collections.emptyList();
        }
        List<String> images;
        try {
            images = objectMapper.readValue(imagesJson, new TypeReference<List<String>>() {
            });
        } catch (Exception e) {
            throw new IllegalArgumentException(INVALID_MESSAGE);
        }
        if (images == null) {
            return Collections.emptyList();
        }
        for (String url : images) {
            if (url == null) {
                throw new IllegalArgumentException(INVALID_MESSAGE);
            }
            if (MediaUrls.isMediaUrl(url) && !MediaUrls.isOwnedBy(url, "tasks", ownerStuId)) {
                throw new IllegalArgumentException(INVALID_MESSAGE);
            }
        }
        return images;
    }
}
