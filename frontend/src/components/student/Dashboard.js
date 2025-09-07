import React from "react";
import {
  LogOut,
  User,
  FileBarChart,
  Layout,
  FolderKanban,
  Database,
  PieChart,
  Building,
} from "lucide-react";

const Dashboard = ({ onLogout, user }) => {
  const getUserDisplayName = () => {
    if (user?.user_metadata?.username) {
      return user.user_metadata.username;
    }
    return user?.email || "User";
  };

  const getUserType = () => {
    return user?.user_metadata?.usertype || "Unknown";
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-xl md:text-2xl font-semibold text-gray-800">
                Project Allocation System
              </h1>
            </div>
            <div className="flex items-center space-x-4">
              <div className="px-3 py-1 bg-indigo-100 border border-indigo-200 rounded text-indigo-700 text-sm font-medium">
                {getUserType()} Account
              </div>
              <button
                onClick={onLogout}
                className="inline-flex items-center px-3 py-1.5 bg-primary hover:bg-primary/90 text-white text-sm font-medium rounded transition-colors"
              >
                <LogOut className="h-4 w-4 mr-1" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
          <div className="text-center mb-6">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-800 mb-3">
              Welcome to Dashboard
            </h1>
            <p className="text-gray-600 text-lg mb-6">
              You have successfully logged in to the Project Allocation System
            </p>

            {user && (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 max-w-lg mx-auto">
                <div className="flex items-center mb-3 pb-3 border-b border-gray-200">
                  <User className="h-5 w-5 text-primary mr-2" />
                  <h3 className="text-lg font-medium text-gray-800">
                    User Information
                  </h3>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="text-gray-500 text-right font-medium">
                    Username:
                  </div>
                  <div className="text-gray-900">{getUserDisplayName()}</div>

                  <div className="text-gray-500 text-right font-medium">
                    User Type:
                  </div>
                  <div className="text-gray-900">{getUserType()}</div>

                  <div className="text-gray-500 text-right font-medium">
                    User ID:
                  </div>
                  <div className="text-gray-900 truncate">{user.id}</div>
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-wrap justify-center gap-4">
            <button
              onClick={onLogout}
              className="inline-flex items-center px-4 py-2 bg-primary hover:bg-primary/90 text-white text-sm font-medium rounded-md transition-colors"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </button>

            <button className="inline-flex items-center px-4 py-2 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 text-sm font-medium rounded-md transition-colors">
              <Building className="h-4 w-4 mr-2" />
              View Projects
            </button>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center mb-6">
            <Layout className="h-5 w-5 text-primary mr-2" />
            <h2 className="text-xl font-semibold text-gray-800">
              Quick Actions
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white border border-gray-200 hover:border-primary/70 rounded-lg p-5 transition-all hover:shadow-md cursor-pointer group">
              <div className="flex items-center mb-3 text-gray-700 group-hover:text-primary">
                <FolderKanban className="h-5 w-5 mr-2" />
                <h3 className="font-semibold">Projects</h3>
              </div>
              <p className="text-gray-600 text-sm">
                View and manage all projects in the system. Add, edit, or
                archive projects as needed.
              </p>
            </div>

            <div className="bg-white border border-gray-200 hover:border-primary/70 rounded-lg p-5 transition-all hover:shadow-md cursor-pointer group">
              <div className="flex items-center mb-3 text-gray-700 group-hover:text-primary">
                <Database className="h-5 w-5 mr-2" />
                <h3 className="font-semibold">Allocations</h3>
              </div>
              <p className="text-gray-600 text-sm">
                Manage project allocations and assignments. Review and finalize
                project matches.
              </p>
            </div>

            <div className="bg-white border border-gray-200 hover:border-primary/70 rounded-lg p-5 transition-all hover:shadow-md cursor-pointer group">
              <div className="flex items-center mb-3 text-gray-700 group-hover:text-primary">
                <FileBarChart className="h-5 w-5 mr-2" />
                <h3 className="font-semibold">Reports</h3>
              </div>
              <p className="text-gray-600 text-sm">
                Generate detailed reports about project allocations, student
                preferences and more.
              </p>
            </div>
          </div>
        </div>

        {/* Stats Overview (can be added as needed) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Total Projects
                </p>
                <p className="text-2xl font-semibold text-gray-800 mt-1">24</p>
              </div>
              <div className="h-12 w-12 bg-indigo-50 rounded-full flex items-center justify-center">
                <FolderKanban className="h-6 w-6 text-primary" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Allocated</p>
                <p className="text-2xl font-semibold text-gray-800 mt-1">18</p>
              </div>
              <div className="h-12 w-12 bg-green-50 rounded-full flex items-center justify-center">
                <PieChart className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Pending</p>
                <p className="text-2xl font-semibold text-gray-800 mt-1">6</p>
              </div>
              <div className="h-12 w-12 bg-yellow-50 rounded-full flex items-center justify-center">
                <Database className="h-6 w-6 text-yellow-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">Students</p>
                <p className="text-2xl font-semibold text-gray-800 mt-1">120</p>
              </div>
              <div className="h-12 w-12 bg-blue-50 rounded-full flex items-center justify-center">
                <User className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
