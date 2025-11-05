/*
 * Display a dialog shows download files and URLs for copy or download.
 * Include filename display, copy function and download function.
 */
import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogActions,
  Box,
  Divider,
  IconButton,
  Tooltip,
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import { OctagonAlert } from 'lucide-react';
import CustomButton from '../Common/Button';
import CustomTypography from '../Common/Typography';
import { ScrollableSection } from '../Common/ScrollableSection';

interface Props {
  open: boolean;
  onClose: () => void;
  fileIds: string[];
  urlMap: Record<string, string>;
  missingIds: Set<string>;
  nameMap: Record<string, string>;
  loading: boolean;
  error: string;
}

export default function DownloadList({
  open,
  onClose,
  fileIds,
  urlMap,
  missingIds,
  nameMap,
  loading,
  error,
}: Props) {

  // copy separate link
  const copyToClipboard = (text: string) => {
    try {
      navigator.clipboard.writeText(text);
    }catch (err){
      console.warn('fail copy', err);
    }
  };

  // copy all link (copy all button)
  const copyAll = () => {
    try{
      const urls = fileIds.filter(id => urlMap[id]).map(id => urlMap[id]);
      navigator.clipboard.writeText(urls.join('\n'));
    }catch (err){
      console.warn('fail copy all', err);
    }
  };

  // download as txt file
  const downloadAsTxt = () => {
    const urls = fileIds.filter(id => urlMap[id]).map(id => urlMap[id]).join('\n');
    const blob = new Blob([urls], { type: 'text/plain' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'download_links.txt';
    link.click();
  };

  const isParamError =
    error &&
    (error.toLowerCase().includes('no patient') || error.toLowerCase().includes('no file'));

  // Render dialog
    return (
    <>
      {isParamError ? (
        // No file selected
        <Dialog open={open} onClose={onClose} data-testid='download-dialog'>
          <DialogContent sx={{ p: 3, textAlign: 'center' }}>
            <CustomTypography style={{ color: 'black', fontWeight: 500 }}>
              Please choose at least one file.
            </CustomTypography>
          </DialogContent>
          <DialogActions sx={{ justifyContent: 'center', pb: 2 }}>
            <CustomButton
              label="OK"
              onClick={onClose}
              style={{ borderRadius: '8px', padding: '6px 15px' }}
            />
          </DialogActions>
        </Dialog>
      ) : (
        // Normal download links
        <Dialog data-testid='download-dialog'
          open={open}
          onClose={onClose}
          sx={{ '& .MuiDialog-paper': { width: '400px', maxWidth: '90vw' } }}
        >
          <DialogContent sx={{ px: 2, pt: 2, pb: 0 }}>
            <ScrollableSection style={{ maxHeight: '300px', overflow: 'auto' }}>
              <Box display="flex" flexDirection="column">
                {loading ? (
                  <CustomTypography>Loading...</CustomTypography>
                ) : error ? (
                  <CustomTypography style={{ color: 'black' }}>{error}</CustomTypography>
                ) : (
                  fileIds.map((fileId, index) => {
                    const isMissing = missingIds.has(fileId);
                    return (
                      <React.Fragment key={index}>
                        <Box display="flex" justifyContent="space-between" alignItems="center" sx={{ px: 1, py: 1 }}>
                          <CustomTypography
                            noWrap
                            style={{
                              fontSize: '15px',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                              maxWidth: '370px',
                            }}
                          >
                            {nameMap[fileId] || fileId}
                          </CustomTypography>
                          {isMissing ? (
                            <Tooltip title="File not found">
                              <span>
                                <IconButton disabled size="small">
                                  <OctagonAlert color="red" size={18} />
                                </IconButton>
                              </span>
                            </Tooltip>
                          ) : (
                            <IconButton onClick={() => copyToClipboard(urlMap[fileId])} size="small" data-testid={`copy-url-${index}`}>
                              <ContentCopyIcon fontSize="small" />
                            </IconButton>
                          )}
                        </Box>
                        {index < fileIds.length - 1 && <Divider sx={{ opacity: 0.2 }} />}
                      </React.Fragment>
                    );
                  })
                )}
              </Box>
            </ScrollableSection>
          </DialogContent>

          {/* buttom */}
          <DialogActions sx={{ px: 2, pb: 2, pt: 1 }}>
            <Box display="flex" width="100%" justifyContent="flex-end" gap={1}>
              <CustomButton label="Copy all" onClick={copyAll} size="small" style={{ minWidth: '110px' }} data-testid='copy-all'/>
              <CustomButton data-testid='download-txt'
                label="Download as TXT file"
                onClick={downloadAsTxt}
                size="small"
                style={{ minWidth: '150px' }}
              />
            </Box>
          </DialogActions>
        </Dialog>
      )}
    </>
  );
}