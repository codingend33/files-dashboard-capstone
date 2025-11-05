/**
 * This file defines the response structures used when returning downloadable file links
 */

//Internal structure representing a fileId-to-S3 URL mapping,
export interface RawPresignedUrl {
    fileId: string;
    url: string;
}

//Final response structure including fileId, fileName, and presigned URL.
export interface DownloadLinkItem {
    fileId: string;
    fileName: string;
    url: string;
}


//
export class GetDownloadLinkResponse {
    downloadLinks: DownloadLinkItem[];
    totalCount: number;
    missingFileNames?: string[];
}
