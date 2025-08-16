import mongoose from 'mongoose';

const notificationSchema = mongoose.Schema({
  image: { type: String, default: null },
  icon: { type: String, default: null },
  recipient: {
    type: mongoose.Schema.Types.ObjectId, 
    refPath: 'recipientType',
    default: null
  },
  recipientType: {
    type: String,
    enum: ['Admin', 'Company', 'User', 'System'],
    required: true
  },
  from: {
    type: mongoose.Schema.Types.ObjectId, 
    refPath: 'fromType',
    default: null
  },
  fromType: {
    type: String,
    enum: ['Admin', 'Company', 'User', 'System'],
    default: 'System'
  },
  name: { 
    type: String, 
    required: true,
    maxlength: 100 
  },
  message: { 
    type: String, 
    required: true,
    maxlength: 500 
  },
  type: {
    type: String,
    default: 'system'
  },
  isRead: {
    type: Boolean,
    default: false
  },
  data: {
    type: mongoose.Schema.Types.Mixed 
  },
  readAt: { type: Date, default: null }
}, { 
  timestamps: true 
});

const Notification = mongoose.model('Notification', notificationSchema);

export default Notification;