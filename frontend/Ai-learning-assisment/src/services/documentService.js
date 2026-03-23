import axiosInstance from "../utils/axiosinstance";
import { API_PATHS } from "../utils/apiPaths";

// Get All Documents
const getDocuments = async () => {
  try {
    const response = await axiosInstance.get(API_PATHS.DOCUMENTS.GET_DOCUMENTS);
    // backend returns { success, count, data: [...] }
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Failed to fetch documents" };
  }
};

// Upload Document
const uploadDocument = async (formData) => {
  try {
    const response = await axiosInstance.post(
      API_PATHS.DOCUMENTS.UPLOAD,
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      }
    );
    // backend returns { success, data: document, message }
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Failed to upload document" };
  }
};

// Delete Document
const deleteDocument = async (id) => {
  try {
    const response = await axiosInstance.delete(
      API_PATHS.DOCUMENTS.DELETE_DOCUMENT(id)
    );
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: "Failed to delete document" };
  }
};

// Get Document By ID
const getDocumentById = async (id) => {
  try {
    const response = await axiosInstance.get(
      API_PATHS.DOCUMENTS.GET_DOCUMENT_BY_ID(id)
    );
    // backend returns { success: true, data: { ...document } }
    return response.data?.data || response.data;
  } catch (error) {
    throw error.response?.data || { message: "Failed to fetch document" };
  }
};

const documentService = {
  getDocuments,
  uploadDocument,
  deleteDocument,
  getDocumentById,
};

export default documentService;