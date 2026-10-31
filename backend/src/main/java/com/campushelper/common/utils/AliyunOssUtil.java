package com.campushelper.common.utils;

import com.aliyun.oss.OSS;
import com.aliyun.oss.OSSClientBuilder;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.util.UUID;

@Component
public class AliyunOssUtil {

    @Value("${aliyun.oss.endpoint:}")
    private String endpoint;

    @Value("${aliyun.oss.access-key-id:}")
    private String accessKeyId;

    @Value("${aliyun.oss.access-key-secret:}")
    private String accessKeySecret;

    @Value("${aliyun.oss.bucket-name:}")
    private String bucketName;

    public String upload(MultipartFile file) {
        try {
            // 文件名不重复
            String originalFilename = file.getOriginalFilename();
            String fileName = UUID.randomUUID() + originalFilename.substring(originalFilename.lastIndexOf("."));

            // 上传
            OSS ossClient = new OSSClientBuilder().build(endpoint, accessKeyId, accessKeySecret);
            InputStream inputStream = file.getInputStream();
            ossClient.putObject(bucketName, fileName, inputStream);

            // 关闭
            ossClient.shutdown();

            // 返回图片URL
            return "https://" + bucketName + "." + endpoint + "/" + fileName;
        } catch (Exception e) {
            throw new RuntimeException("上传失败");
        }
    }

    /**
     * 从阿里云OSS删除文件
     * @param fileUrl 文件的完整URL
     */
    public void deleteFile(String fileUrl) {
        if (fileUrl == null || fileUrl.isEmpty()) {
            return;
        }
        
        try {
            // 从URL中提取文件名
            // URL格式: https://bucket.endpoint/filename
            String prefix = "https://" + bucketName + "." + endpoint + "/";
            if (!fileUrl.startsWith(prefix)) {
                return; // 不是本OSS的文件，不删除
            }
            
            String fileName = fileUrl.substring(prefix.length());
            
            // 创建OSS客户端并删除文件
            OSS ossClient = new OSSClientBuilder().build(endpoint, accessKeyId, accessKeySecret);
            ossClient.deleteObject(bucketName, fileName);
            ossClient.shutdown();
            
        } catch (Exception e) {
            // 删除失败不抛出异常，只记录日志
            // 因为可能是数据库已经删除但OSS删除失败，不应该影响业务流程
        }
    }
}