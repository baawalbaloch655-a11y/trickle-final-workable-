import React from 'react';
import { Card, CardContent, CardHeader } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Link } from 'react-router-dom';

export const SettingsPage = () => {
  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center bg-white p-4 rounded-lg shadow-sm border border-gray-200">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">System Settings</h1>
          <p className="text-sm text-gray-500 mt-1">Manage global firm configurations and preferences</p>
        </div>
      </div>

      <Card>
        <CardHeader><h3 className="text-lg font-medium text-gray-900">Company Information</h3></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Company Name</label>
              <input type="text" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm" defaultValue="Acme Corp" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Industry</label>
              <input type="text" className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm" defaultValue="Technology" />
            </div>
          </div>
          <div className="pt-4"><Button>Save Changes</Button></div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><h3 className="text-lg font-medium text-gray-900">Notification Preferences</h3></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-900">Email Alerts</p>
              <p className="text-sm text-gray-500">Receive email alerts for new candidates.</p>
            </div>
            <button type="button" className="bg-purple-600 relative inline-flex flex-shrink-0 h-6 w-11 border-2 border-transparent rounded-full cursor-pointer transition-colors ease-in-out duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500">
              <span className="translate-x-5 pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow transform ring-0 transition ease-in-out duration-200" />
            </button>
          </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader><h3 className="text-lg font-medium text-gray-900">Access Management</h3></CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-900">Roles & Permissions</p>
              <p className="text-sm text-gray-500">Create custom roles and manage user access levels.</p>
            </div>
            <Link to="/settings/roles" className="btn btn-secondary text-sm">Manage Roles</Link>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><h3 className="text-lg font-medium text-gray-900">Integrations</h3></CardHeader>
        <CardContent>
          <p className="text-sm text-gray-500 mb-4">Connect external services to your workspace.</p>
          <div className="flex space-x-4 border border-gray-200 rounded-lg p-4 items-center justify-between bg-gray-50 text-gray-900">
            <div className="flex items-center">
              <div className="w-10 h-10 bg-white border rounded flex items-center justify-center font-bold text-gray-600 mr-4 shadow-sm">G</div>
              <div>
                <p className="font-medium text-sm">Google Workspace</p>
                <p className="text-xs text-gray-500">Sync calendars and Google Meet links</p>
              </div>
            </div>
            <Button variant="secondary" className="px-3 py-1">Connect</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
