package com.campushelper.config;

import com.campushelper.common.utils.AliyunOssUtil;
import com.campushelper.storage.FileStorageService;
import com.campushelper.storage.LocalFileStorage;
import com.campushelper.storage.OssFileStorage;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * 文件存储装配：配置了 OSS 凭证则使用 OSS，否则回退到本地磁盘。
 */
@Configuration
public class StorageConfig {

    @Bean
    public FileStorageService fileStorageService(AliyunOssUtil ossUtil,
                                                 @Value("${app.upload.dir:uploads}") String dir,
                                                 @Value("${aliyun.oss.access-key-id:}") String keyId,
                                                 @Value("${aliyun.oss.bucket-name:}") String bucket) {
        if (!keyId.isBlank() && !bucket.isBlank()) {
            return new OssFileStorage(ossUtil);
        }
        return new LocalFileStorage(dir);
    }
}
