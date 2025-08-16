import { defaultEmptyResponse } from "../config/defaultResponses.js";
import { notificationFormat } from "../config/formats.js";
import Notification from "../models/Notification.js";

export const getNotifications = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    const { id: userId, role: userRole } = req.user;

    const baseConditions = [
      { recipient: userId, recipientType: userRole },
      { targetRoles: userRole }
    ];

    const adminConditions = userRole === 'admin' 
      ? [
          { recipient: null },
          { recipientType: 'admin' }
        ]
      : [];

    const query = { $or: [...baseConditions, ...adminConditions] };

    const unreadCount = await Notification.countDocuments({
      $and: [
        { $or: [...baseConditions, ...adminConditions] },
        { isRead: false }
      ]
    });

    if (req.query.isRead !== undefined) {
      query.isRead = req.query.isRead === 'true';
    }

    if (req.query.type) {
      query.type = req.query.type;
    }

    if (req.query.search) {
      query.$and = [{
        $or: [
          { name: { $regex: req.query.search, $options: 'i' } },
          { message: { $regex: req.query.search, $options: 'i' } }
        ]
      }];
    }

    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 });

    response.success = true;
    response.isAllowed = true;
    response.count = notifications.length;
    response.unreadCount = unreadCount;
    response.notifications = notifications.map(notification => notificationFormat(notification))
    
    res.json(response);
  } catch (error) {
    console.error("Notification error:", error);
    response.success = false;
    response.message = "Error fetching notifications"
    res.status(500).json(response);
  }
};

export const markAsRead = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    const { id: userId, role: userRole } = req.user;
    const { notificationId } = req.params;

    const notification = await Notification.findOne({
      _id: notificationId,
      $or: [
        { recipient: userId, recipientType: userRole },
        { targetRoles: userRole },
        ...(userRole === 'admin' ? [
          { recipient: null },
          { recipientType: 'admin' }
        ] : [])
      ]
    });

    if (!notification) {
      response.message = "Notification not found or access denied";
      return res.status(404).json(response);
    }

    if (!notification.isRead) {
      notification.isRead = true;
      notification.readAt = new Date();
      await notification.save();
    }

    response.success = true;
    response.isAllowed = true;
    response.notification = notificationFormat(notification);
    res.json(response);
  } catch (error) {
    console.error("Mark as read error:", error);
    response.success = false;
    response.message = "Error marking notification as read";
    res.status(500).json(response);
  }
};

export const markAllAsRead = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    const { id: userId, role: userRole } = req.user;

    const result = await Notification.updateMany(
      {
        isRead: false,
        $or: [
          { recipient: userId, recipientType: userRole },
          { targetRoles: userRole },
          ...(userRole === 'admin' ? [
            { recipient: null },
            { recipientType: 'admin' }
          ] : [])
        ]
      },
      {
        $set: {
          isRead: true,
          readAt: new Date()
        }
      }
    );

    response.success = true;
    response.isAllowed = true;
    response.message = `Marked ${result.modifiedCount} notifications as read`;
    res.json(response);
  } catch (error) {
    console.error("Mark all as read error:", error);
    response.success = false;
    response.message = "Error marking all notifications as read";
    res.status(500).json(response);
  }
};

export default {
  getNotifications,
  markAsRead,
  markAllAsRead,
//   deleteNotification
};