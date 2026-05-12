import React from 'react';
import Notifications from './Notifications';
import ProfileMenu from './ProfileMenu';

export default function HeaderCoord() {
    return (
        <div className="h-20 bg-white/80 backdrop-blur-md border-b border-gray-200 flex items-center justify-between px-6 sm:px-10 z-50 relative flex-shrink-0">
            {/* Left side content can go here if needed in the future */}
            <div></div>

            {/* Top Right Actions (Notifications & Profile) */}
            <div className="flex items-center ml-auto">
                {/* Notification Component */}
                <Notifications />

                {/* User Profile Component */}
                <ProfileMenu />
            </div>
        </div>
    );
}
