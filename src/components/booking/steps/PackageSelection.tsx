import React, { useState, useEffect } from 'react';
import { Package } from 'lucide-react';
import { useBooking } from '../../../contexts/BookingContext';
import { packageService } from '../../../services/packageService';
import { LoadingSpinner } from '../../common/LoadingSpinner';

interface PackageOption {
  id: string;
  name: string;
  description: string | null;
  inclusions: string[];
  price: number;
  duration: string | null;
  is_active: boolean;
}

export const PackageSelection: React.FC = () => {
  const { bookingData, updateBookingData } = useBooking();
  const [packages, setPackages] = useState<PackageOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPackages = async () => {
      try {
        setLoading(true);
        const data = await packageService.getPackages();
        setPackages(data.filter(pkg => pkg.is_active));
      } catch (err) {
        setError('Failed to load packages');
        console.error('Error fetching packages:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchPackages();
  }, []);

  const handlePackageSelect = (selectedPackage: PackageOption) => {
    updateBookingData({
      package_id: selectedPackage.id,
      package_name: selectedPackage.name,
      package_price: selectedPackage.price,
    });
  };

  const handleSkipPackage = () => {
    updateBookingData({
      package_id: null,
      package_name: null,
      package_price: 0,
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600 mb-4">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="text-center mb-8">
        <Package className="w-12 h-12 text-green-600 mx-auto mb-4" />
        <h2 className="text-3xl font-bold text-gray-900 mb-2">
          Choose Your Package
        </h2>
        <p className="text-gray-600">
          Select an optional package to enhance your stay, or skip to continue with villa booking only.
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        {packages.map((pkg) => (
          <div
            key={pkg.id}
            className={`border-2 rounded-lg p-6 cursor-pointer transition-all duration-200 ${
              bookingData.package_id === pkg.id
                ? 'border-green-500 bg-green-50'
                : 'border-gray-200 hover:border-green-300'
            }`}
            onClick={() => handlePackageSelect(pkg)}
          >
            <div className="text-center">
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {pkg.name}
              </h3>
              {pkg.duration && (
                <p className="text-sm text-gray-500 mb-3">
                  Duration: {pkg.duration}
                </p>
              )}
              <p className="text-2xl font-bold text-green-600 mb-4">
                ₹{pkg.price.toLocaleString()}
              </p>
              {pkg.description && (
                <p className="text-gray-600 text-sm mb-4">
                  {pkg.description}
                </p>
              )}
              <div className="text-left">
                <h4 className="font-medium text-gray-900 mb-2">Inclusions:</h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  {pkg.inclusions.map((inclusion, index) => (
                    <li key={index} className="flex items-start">
                      <span className="text-green-500 mr-2">✓</span>
                      {inclusion}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="text-center">
        <button
          onClick={handleSkipPackage}
          className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:border-gray-400 transition-colors duration-200"
        >
          Skip Package - Villa Only
        </button>
      </div>

      {bookingData.package_id && (
        <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
          <h3 className="font-semibold text-green-800 mb-2">Selected Package:</h3>
          <p className="text-green-700">
            {bookingData.package_name} - ₹{bookingData.package_price.toLocaleString()}
          </p>
        </div>
      )}
    </div>
  );
};