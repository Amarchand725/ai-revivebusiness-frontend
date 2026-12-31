import React, { useEffect, useState } from 'react';
import { Box, ButtonBase, CircularProgress, Tooltip, Typography } from '@mui/material';
import ArchiveOutlinedIcon from '@mui/icons-material/ArchiveOutlined';
import ArticleOutlinedIcon from '@mui/icons-material/ArticleOutlined';
import AudioFileOutlinedIcon from '@mui/icons-material/AudioFileOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';
import PictureAsPdfOutlinedIcon from '@mui/icons-material/PictureAsPdfOutlined';
import TableChartOutlinedIcon from '@mui/icons-material/TableChartOutlined';
import VideoFileOutlinedIcon from '@mui/icons-material/VideoFileOutlined';

export const attachmentName = (attachment) =>
  attachment?.document_name ?? attachment?.file_name ?? attachment?.title ?? 'Attachment';

const attachmentPath = (attachment) =>
  attachment?.path ?? attachment?.file_path ?? attachment?.file_url ?? attachment?.url ?? '';

export const isImageAttachment = (attachment) => {
  const mime = String(attachment?.mime_type ?? attachment?.type ?? '').toLowerCase();
  return mime.startsWith('image/') || /\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(attachmentName(attachment));
};

export const attachmentTypeIcon = (attachment, fontSize = 'small') => {
  const mime = String(attachment?.mime_type ?? attachment?.type ?? '').toLowerCase();
  const name = attachmentName(attachment).toLowerCase();

  if (isImageAttachment(attachment)) return <ImageOutlinedIcon fontSize={fontSize} />;
  if (mime.includes('pdf') || /\.pdf$/i.test(name)) return <PictureAsPdfOutlinedIcon fontSize={fontSize} />;
  if (mime.includes('sheet') || mime.includes('excel') || /\.(csv|xls|xlsx)$/i.test(name)) {
    return <TableChartOutlinedIcon fontSize={fontSize} />;
  }
  if (mime.includes('word') || /\.(doc|docx)$/i.test(name)) return <ArticleOutlinedIcon fontSize={fontSize} />;
  if (mime.startsWith('audio/') || /\.(mp3|wav|ogg|m4a)$/i.test(name)) return <AudioFileOutlinedIcon fontSize={fontSize} />;
  if (mime.startsWith('video/') || /\.(webm|mp4)$/i.test(name)) return <VideoFileOutlinedIcon fontSize={fontSize} />;
  if (mime.includes('zip') || mime.includes('rar') || mime.includes('7z') || /\.(zip|rar|7z|tar|gz)$/i.test(name)) {
    return <ArchiveOutlinedIcon fontSize={fontSize} />;
  }
  return <DescriptionOutlinedIcon fontSize={fontSize} />;
};

export default function AttachmentPreview({ attachment, onDownload, downloading = false }) {
  const [imageFailed, setImageFailed] = useState(false);
  const path = attachmentPath(attachment);
  const showImage = isImageAttachment(attachment) && path && !imageFailed;
  const name = attachmentName(attachment);

  useEffect(() => setImageFailed(false), [path]);

  return (
    <Tooltip title={name} arrow>
      <ButtonBase
        type="button"
        onClick={() => onDownload(attachment)}
        disabled={downloading}
        aria-label={`Download ${name}`}
        sx={{
          width: 148,
          p: 0.75,
          border: '1px solid',
          borderColor: 'divider',
          borderRadius: 1.5,
          bgcolor: 'background.paper',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'stretch',
          textAlign: 'left',
          '&:hover': { borderColor: 'primary.main', bgcolor: 'action.hover' },
          '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: 2 },
        }}
      >
        <Box
          sx={{
            width: '100%',
            height: 88,
            mb: 0.75,
            borderRadius: 1,
            overflow: 'hidden',
            bgcolor: 'grey.100',
            color: 'text.secondary',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {downloading ? <CircularProgress size={22} /> : showImage ? (
            <Box
              component="img"
              src={path}
              alt={name}
              loading="lazy"
              onError={() => setImageFailed(true)}
              sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          ) : React.cloneElement(attachmentTypeIcon(attachment, 'large'), { sx: { fontSize: 40 } })}
        </Box>
        <Typography variant="caption" noWrap sx={{ width: '100%', fontWeight: 500 }}>
          {name}
        </Typography>
      </ButtonBase>
    </Tooltip>
  );
}
