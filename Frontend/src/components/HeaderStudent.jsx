import React from 'react';
import Notifications from './Notifications';
import ProfileMenu from './ProfileMenu';

export default function HeaderStudent() {
    return (
        <div className="h-20 bg-white/80 backdrop-blur-md border-b border-gray-200 flex items-center justify-between px-6 sm:px-10 z-50 relative flex-shrink-0">
            <div></div>
            <div className="flex items-center ml-auto">
                <Notifications userRole="student" />
                <ProfileMenu />
            </div>
        </div>
    );
}
