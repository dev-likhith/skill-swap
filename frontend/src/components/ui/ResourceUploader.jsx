import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload, X, FileText, Image, File as FileIcon, Loader2,
  Download, Trash2, CheckCircle2,
} from 'lucide-react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

// ─── File Type Icon ──────────────────────────────────────────────────────────
const FileTypeIcon = ({ mimeType }) => {
  if (mimeType?.startsWith('image/')) return <Image className="w-5 h-5 text-blue-500" />;
  if (mimeType === 'application/pdf') return <FileText className="w-5 h-5 text-red-500" />;
  return <File className="w-5 h-5 text-gray-500" />;
};

// ─── Format file size ────────────────────────────────────────────────────────
const formatSize = (bytes) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

// ─── Single Resource Item ────────────────────────────────────────────────────
export const ResourceItem = ({ resource, currentUserId, onDelete }) => {
  const [deleting, setDeleting] = useState(false);
  const isOwner = resource.uploader?._id === currentUserId;

  const handleDelete = async () => {
    if (!window.confirm('Delete this file?')) return;
    setDeleting(true);
    try {
      await api.delete(`/resources/${resource._id}`);
      toast.success('File deleted');
      onDelete?.(resource._id);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete file');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -30 }}
      className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 border border-gray-100 hover:border-primary-200 hover:bg-primary-50/30 transition-all group"
    >
      <div className="w-9 h-9 rounded-lg bg-white border border-gray-200 flex items-center justify-center shrink-0 shadow-sm">
        <FileTypeIcon mimeType={resource.mimeType} />
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-800 truncate">{resource.originalName}</p>
        <div className="flex items-center gap-2 text-xs text-gray-400 mt-0.5">
          <span>{formatSize(resource.size)}</span>
          <span>·</span>
          <span>{resource.uploader?.name}</span>
          {resource.description && (
            <>
              <span>·</span>
              <span className="truncate max-w-24 italic">{resource.description}</span>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <a
          href={resource.fileUrl}
          target="_blank"
          rel="noopener noreferrer"
          download={resource.originalName}
          title="Download"
          className="p-1.5 rounded-lg text-gray-400 hover:text-primary-500 hover:bg-primary-50 transition-colors"
        >
          <Download className="w-4 h-4" />
        </a>
        {isOwner && (
          <button
            onClick={handleDelete}
            disabled={deleting}
            title="Delete"
            className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors disabled:opacity-50"
          >
            {deleting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
          </button>
        )}
      </div>
    </motion.div>
  );
};

// ─── Resource Uploader ────────────────────────────────────────────────────────
const ResourceUploader = ({ sessionId, currentUserId, onUploaded }) => {
  const [files, setFiles] = useState([]);
  const [description, setDescription] = useState('');
  const [uploading, setUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef(null);

  const handleFiles = (fileList) => {
    const newFiles = Array.from(fileList).slice(0, 5);
    setFiles((prev) => {
      const combined = [...prev, ...newFiles].slice(0, 5);
      return combined;
    });
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const removeFile = (index) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (files.length === 0) {
      toast.error('Please select files to upload');
      return;
    }

    setUploading(true);
    const formData = new FormData();
    formData.append('sessionId', sessionId);
    formData.append('description', description);
    files.forEach((f) => formData.append('files', f));

    try {
      const { data } = await api.post('/resources', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success(`${data.data.length} file(s) uploaded!`);
      setFiles([]);
      setDescription('');
      onUploaded?.(data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-3">
      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
          isDragging
            ? 'border-primary-400 bg-primary-50'
            : 'border-gray-200 hover:border-primary-300 hover:bg-gray-50'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          className="hidden"
          accept="image/*,.pdf,.doc,.docx,.ppt,.pptx,.txt,.md"
          onChange={(e) => handleFiles(e.target.files)}
        />
        <div className="w-10 h-10 rounded-xl bg-primary-100 flex items-center justify-center mx-auto mb-2">
          <Upload className="w-5 h-5 text-primary-500" />
        </div>
        <p className="text-sm font-medium text-gray-700">
          {isDragging ? 'Drop files here' : 'Click or drag files to upload'}
        </p>
        <p className="text-xs text-gray-400 mt-1">
          Images, PDF, Word, PPT, TXT · Max 10MB each · Up to 5 files
        </p>
      </div>

      {/* File list */}
      <AnimatePresence>
        {files.map((file, idx) => (
          <motion.div
            key={`${file.name}-${idx}`}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 border border-gray-100"
          >
            <FileTypeIcon mimeType={file.type} />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-700 truncate">{file.name}</p>
              <p className="text-xs text-gray-400">{formatSize(file.size)}</p>
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); removeFile(idx); }}
              className="p-1 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>

      {files.length > 0 && (
        <>
          {/* Description */}
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Add a description (optional)"
            className="input-field text-sm"
            maxLength={300}
          />

          {/* Upload button */}
          <button
            onClick={handleUpload}
            disabled={uploading}
            className="w-full btn-primary text-sm !py-3 disabled:opacity-50"
          >
            {uploading ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Uploading...</>
            ) : (
              <><Upload className="w-4 h-4" /> Upload {files.length} File{files.length > 1 ? 's' : ''}</>
            )}
          </button>
        </>
      )}
    </div>
  );
};

export default ResourceUploader;
