import { MulterModuleAsyncOptions } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { existsSync, mkdirSync } from 'fs';
import { HttpException, HttpStatus } from '@nestjs/common';
import { randomUUID } from 'crypto';

export const multerConfigFactory = (
    folder: string,
    options: { maxSize: number; allowedMimeTypes: string[] },
): MulterModuleAsyncOptions => {
    return {
        useFactory: () => {
            return {
                storage: diskStorage({
                    destination: (req, file, cb) => {
                        const uploadPath = `./uploads/${folder}`;
                        if (!existsSync(uploadPath)) {
                            mkdirSync(uploadPath, { recursive: true });
                        }
                        cb(null, uploadPath);
                    },
                    filename: (req, file, cb) => {
                        const uniqueSuffix = randomUUID();
                        cb(null, `${uniqueSuffix}${extname(file.originalname)}`);
                    },
                }),
                limits: {
                    fileSize: options.maxSize,
                },
                fileFilter: (req, file, cb) => {
                    if (options.allowedMimeTypes.includes(file.mimetype)) {
                        cb(null, true);
                    } else {
                        cb(
                            new HttpException(
                                `Unsupported file type ${extname(file.originalname)}`,
                                HttpStatus.BAD_REQUEST,
                            ),
                            false,
                        );
                    }
                },
            };
        },
    };
};
