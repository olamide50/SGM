import React, { useState } from 'react';
import { useAppContext } from '../hooks/useAppContext';
import { useAuth } from '../hooks/useAuth';
import { Button } from '../components/common/Button';
import db from '../services/db';

const SettingsPage: React.FC = () => {
  const { settings, setSettings } = useAppContext();
  const { logout } = useAuth();
  const [formData, setFormData] = useState(settings);
  const [logoPreview, setLogoPreview] = useState(settings.institutionLogo);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ 
        ...prev, 
        [name]: type === 'checkbox' ? checked : value 
    }));
  };
  
  const handlePinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target;
    // Allow only 4 digits for the PIN
    if (/^\d{0,4}$/.test(value)) {
        setFormData(prev => ({ ...prev, offlinePin: value }));
    }
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setFormData({ ...formData, institutionLogo: base64String });
        setLogoPreview(base64String);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSettings(formData);
    alert('Settings saved successfully!');
  };
  
  const handleBackup = () => {
    db.backupData();
  };

  const handleRestore = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (window.confirm('Are you sure you want to restore data? This will overwrite all current data.')) {
        try {
          await db.restoreData(file);
          alert('Data restored successfully! The application will now reload.');
          window.location.reload();
        } catch (error: any) {
          alert(`Error restoring data: ${error.message}`);
        }
      }
    }
  };

  return (
    <div className="space-y-8">
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Administrative Details</h2>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Dean, PG School</label>
              <input type="text" name="deanPgSchool" value={formData.deanPgSchool || ''} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Vice Chancellor</label>
              <input type="text" name="viceChancellor" value={formData.viceChancellor} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Dean of College</label>
              <input type="text" name="deanOfCollege" value={formData.deanOfCollege} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Head of Department</label>
              <input type="text" name="headOfDepartment" value={formData.headOfDepartment} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Institution Logo</label>
            <div className="mt-1 flex items-center space-x-4">
              {logoPreview && <img src={logoPreview} alt="Logo Preview" className="h-16 w-16 object-contain rounded-full bg-gray-100" />}
              <input type="file" accept="image/*" onChange={handleLogoChange} className="block text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-green-50 file:text-primary hover:file:bg-green-100"/>
            </div>
          </div>
          <div className="text-right">
            <Button type="submit">Save Settings</Button>
          </div>
        </form>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Security</h2>
        <form onSubmit={handleSave} className="space-y-4">
            <div className="flex items-center">
                <input type="checkbox" name="isLoginEnabled" checked={formData.isLoginEnabled} onChange={handleChange} id="login-toggle" className="h-4 w-4 text-primary border-gray-300 rounded focus:ring-primary" />
                <label htmlFor="login-toggle" className="ml-2 block text-sm text-gray-900">Enable Login Feature</label>
            </div>
            {formData.isLoginEnabled && (
                 <div>
                    <label className="block text-sm font-medium text-gray-700">Set 4-Digit Offline PIN</label>
                    <input type="password" name="offlinePin" value={formData.offlinePin || ''} onChange={handlePinChange} className="mt-1 block w-40 border border-gray-300 rounded-md shadow-sm p-2" placeholder="e.g., 1234" />
                    <p className="text-xs text-gray-500 mt-1">Used for accessing the app when offline.</p>
                </div>
            )}
            <div className="text-right">
                <Button type="submit">Save Security Settings</Button>
            </div>
        </form>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Data Management</h2>
        <div className="flex flex-col md:flex-row gap-4">
          <Button onClick={handleBackup}>Backup Data</Button>
          <label className="bg-secondary hover:bg-green-600 text-white font-semibold px-4 py-2 rounded-md cursor-pointer transition-all duration-300 shadow-sm text-center">
            Restore Data
            <input type="file" className="hidden" accept=".json" onChange={handleRestore} />
          </label>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;