package com.campushelper.storage;

import org.springframework.web.multipart.MultipartFile;

/**
 * 文件存储抽象：屏蔽本地磁盘与对象存储（阿里云 OSS）的差异。
 */
public interface FileStorageService {

    /**
     * 上传文件并返回可访问的公开 URL。
     *
     * @param file   待上传文件
     * @param folder 逻辑目录，例如 avatars / tasks
     * @return 公开访问 URL
     */
    String upload(MultipartFile file, String folder);

    /**
     * 根据公开 URL 删除文件；URL 不属于本存储时静默忽略。
     *
     * @param url 公开访问 URL
     */
    void delete(String url);
}
