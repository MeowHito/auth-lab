import * as fs from 'fs/promises';
import { join } from 'path';

export async function safeUnlinkByRelativePath(relativePath: string): Promise<void> {
    try {
        const filePath = join(process.cwd(), relativePath);
        await fs.unlink(filePath);
    } catch (error) {
        // Ignore error if file doesn't exist
        if ((error as any).code !== 'ENOENT') {
            console.error(`Failed to delete file: ${relativePath}`, error);
        }
    }
}
