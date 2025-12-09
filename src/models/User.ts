import mongoose, { Document, Schema } from 'mongoose';

export interface IUser extends Document {
    name: string;
    email: string;
    phone: string;
    passwordHash: string;
    avatarUrl?: string;
    statusMessage?: string;
    lastSeen: Date;
    online: boolean;
    expoPushToken?: string;
    blockedUsers: mongoose.Types.ObjectId[];
    archivedChats: mongoose.Types.ObjectId[];
    twoStepVerification: {
        enabled: boolean;
        pin?: string;
        email?: string;
    };
    privacy: {
        lastSeen: 'everyone' | 'contacts' | 'nobody';
        profilePhoto: 'everyone' | 'contacts' | 'nobody';
        about: 'everyone' | 'contacts' | 'nobody';
        status: 'everyone' | 'contacts' | 'nobody';
        readReceipts: boolean;
        groups: 'everyone' | 'contacts' | 'nobody';
        liveLocation: 'everyone' | 'contacts' | 'nobody';
    };
    businessProfile?: {
        isBusinessAccount: boolean;
        businessName?: string;
        category?: string;
        description?: string;
        address?: string;
        email?: string;
        website?: string;
        hours?: string;
        verified: boolean;
    };
    settings: {
        notifications: {
            messages: boolean;
            groups: boolean;
            calls: boolean;
            sound: boolean;
            vibration: boolean;
        };
        security: {
            screenLock: boolean;
            fingerprintLock: boolean;
            showSecurityNotifications: boolean;
        };
        dataUsage: {
            autoDownloadMobile: boolean;
            autoDownloadWiFi: boolean;
            lowDataMode: boolean;
        };
    };
    createdAt: Date;
    updatedAt: Date;
}

const userSchema = new Schema<IUser>(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },
        phone: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },
        passwordHash: {
            type: String,
            required: true,
        },
        avatarUrl: {
            type: String,
        },
        statusMessage: {
            type: String,
            default: 'Hey there! I am using WhatsApp',
        },
        lastSeen: {
            type: Date,
            default: Date.now,
        },
        online: {
            type: Boolean,
            default: false,
        },
        expoPushToken: {
            type: String,
        },
        blockedUsers: [
            {
                type: Schema.Types.ObjectId,
                ref: 'User',
            },
        ],
        archivedChats: [
            {
                type: Schema.Types.ObjectId,
                ref: 'Conversation',
            },
        ],
        twoStepVerification: {
            enabled: {
                type: Boolean,
                default: false,
            },
            pin: String,
            email: String,
        },
        privacy: {
            lastSeen: {
                type: String,
                enum: ['everyone', 'contacts', 'nobody'],
                default: 'everyone',
            },
            profilePhoto: {
                type: String,
                enum: ['everyone', 'contacts', 'nobody'],
                default: 'everyone',
            },
            about: {
                type: String,
                enum: ['everyone', 'contacts', 'nobody'],
                default: 'everyone',
            },
            status: {
                type: String,
                enum: ['everyone', 'contacts', 'nobody'],
                default: 'contacts',
            },
            readReceipts: {
                type: Boolean,
                default: true,
            },
            groups: {
                type: String,
                enum: ['everyone', 'contacts', 'nobody'],
                default: 'everyone',
            },
            liveLocation: {
                type: String,
                enum: ['everyone', 'contacts', 'nobody'],
                default: 'contacts',
            },
        },
        businessProfile: {
            isBusinessAccount: {
                type: Boolean,
                default: false,
            },
            businessName: String,
            category: String,
            description: String,
            address: String,
            email: String,
            website: String,
            hours: String,
            verified: {
                type: Boolean,
                default: false,
            },
        },
        settings: {
            notifications: {
                messages: {
                    type: Boolean,
                    default: true,
                },
                groups: {
                    type: Boolean,
                    default: true,
                },
                calls: {
                    type: Boolean,
                    default: true,
                },
                sound: {
                    type: Boolean,
                    default: true,
                },
                vibration: {
                    type: Boolean,
                    default: true,
                },
            },
            security: {
                screenLock: {
                    type: Boolean,
                    default: false,
                },
                fingerprintLock: {
                    type: Boolean,
                    default: false,
                },
                showSecurityNotifications: {
                    type: Boolean,
                    default: true,
                },
            },
            dataUsage: {
                autoDownloadMobile: {
                    type: Boolean,
                    default: true,
                },
                autoDownloadWiFi: {
                    type: Boolean,
                    default: true,
                },
                lowDataMode: {
                    type: Boolean,
                    default: false,
                },
            },
        },
    },
    {
        timestamps: true,
    }
);

userSchema.index({ online: 1 });

export const User = mongoose.model<IUser>('User', userSchema);
