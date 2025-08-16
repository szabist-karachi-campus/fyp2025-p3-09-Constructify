import APIService from "../services/APIService";

export const fetchNotifications = async () => {
  try {
    const response = await APIService.get('general/notification/notifications');
    return response;
  } catch (error) {
    return error;
  }
};

export const markReadNotification = async (id) => {
  try {
    const response = await APIService.put(`general/notification/${id}`);
    return response;
  } catch (error) {
    return error;
  }
};
