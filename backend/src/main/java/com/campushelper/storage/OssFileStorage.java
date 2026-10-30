package com.campushelper.storage;

import com.campushelper.common.utils.AliyunOssUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.web.multipart.MultipartFile;

/**
 * 阿里云 OSS 存储实现：委托给既有的 {@link AliyunOssUtil}。
 */
@RequiredArgsConstructor
public class OssFileStorage implements FileStorageService {

    private final AliyunOssUtil aliyunOssUtil;

    @Override
    public String upload(MultipartFile file, String folder) {
        return aliyunOssUtil.upload(file);
    }

    @Override
    public void delete(String url) {
        aliyunOssUtil.deleteFile(url);
    }
}
