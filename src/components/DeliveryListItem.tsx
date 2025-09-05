import React from 'react';
import { Card } from './Card';
import { Button } from './Button';
import { RatingStars } from './RatingStars';
import { 
  Package, 
  MapPin, 
  Clock, 
  DollarSign, 
  User, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Truck
} from 'lucide-react';
import { Delivery, DeliveryStatus } from '../types';
import { formatDistanceToNow } from 'date-fns';

interface DeliveryListItemProps {
  delivery: Delivery;
  variant?: 'pending' | 'inProgress' | 'completed' | 'cancelled';
  onAction?: (action: string, deliveryId: string) => void;
  showCourierInfo?: boolean;
  className?: string;
}

export function DeliveryListItem({ 
  delivery, 
  variant,
  onAction,
  showCourierInfo = true,
  className = ''
}: DeliveryListItemProps) {
  const getStatusColor = (status: DeliveryStatus) => {
    switch (status) {
      case 'pending':
        return 'text-yellow-600 bg-yellow-100';
      case 'matched':
      case 'accepted':
        return 'text-blue-600 bg-blue-100';
      case 'picked_up':
      case 'in_transit':
        return 'text-purple-600 bg-purple-100';
      case 'delivered':
        return 'text-green-600 bg-green-100';
      case 'cancelled':
        return 'text-red-600 bg-red-100';
      case 'disputed':
        return 'text-orange-600 bg-orange-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = (status: DeliveryStatus) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-4 h-4" />;
      case 'matched':
      case 'accepted':
        return <User className="w-4 h-4" />;
      case 'picked_up':
      case 'in_transit':
        return <Truck className="w-4 h-4" />;
      case 'delivered':
        return <CheckCircle className="w-4 h-4" />;
      case 'cancelled':
        return <XCircle className="w-4 h-4" />;
      case 'disputed':
        return <AlertCircle className="w-4 h-4" />;
      default:
        return <Package className="w-4 h-4" />;
    }
  };

  const getActionButtons = () => {
    switch (delivery.status) {
      case 'pending':
        return (
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => onAction?.('edit', delivery.deliveryId)}
            >
              Edit
            </Button>
            <Button 
              variant="destructive" 
              size="sm"
              onClick={() => onAction?.('cancel', delivery.deliveryId)}
            >
              Cancel
            </Button>
          </div>
        );
      case 'matched':
        return (
          <div className="flex gap-2">
            <Button 
              variant="primary" 
              size="sm"
              onClick={() => onAction?.('accept', delivery.deliveryId)}
            >
              Accept Courier
            </Button>
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => onAction?.('decline', delivery.deliveryId)}
            >
              Find Another
            </Button>
          </div>
        );
      case 'accepted':
      case 'picked_up':
      case 'in_transit':
        return (
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => onAction?.('track', delivery.deliveryId)}
          >
            Track Delivery
          </Button>
        );
      case 'delivered':
        return (
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => onAction?.('rate', delivery.deliveryId)}
          >
            Rate & Review
          </Button>
        );
      default:
        return null;
    }
  };

  const formatStatus = (status: DeliveryStatus) => {
    return status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const getUrgencyBadge = (urgency: string) => {
    const urgencyColors = {
      standard: 'bg-gray-100 text-gray-700',
      urgent: 'bg-orange-100 text-orange-700',
      express: 'bg-red-100 text-red-700'
    };

    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${urgencyColors[urgency as keyof typeof urgencyColors] || urgencyColors.standard}`}>
        {urgency.charAt(0).toUpperCase() + urgency.slice(1)}
      </span>
    );
  };

  return (
    <Card variant="default" className={`p-4 hover:shadow-md transition-shadow ${className}`}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-full ${getStatusColor(delivery.status)}`}>
            {getStatusIcon(delivery.status)}
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">
              Delivery #{delivery.deliveryId.slice(-6)}
            </h3>
            <p className="text-sm text-gray-600">
              {formatDistanceToNow(new Date(delivery.createdAt), { addSuffix: true })}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {getUrgencyBadge(delivery.packageDetails.size)} {/* Using size as urgency for demo */}
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(delivery.status)}`}>
            {formatStatus(delivery.status)}
          </span>
        </div>
      </div>

      {/* Location Information */}
      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-2 text-sm">
          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
          <MapPin className="w-4 h-4 text-gray-400" />
          <span className="text-gray-600">From:</span>
          <span className="font-medium">{delivery.pickupLocation.address}</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <div className="w-2 h-2 bg-red-500 rounded-full"></div>
          <MapPin className="w-4 h-4 text-gray-400" />
          <span className="text-gray-600">To:</span>
          <span className="font-medium">{delivery.dropoffLocation.address}</span>
        </div>
      </div>

      {/* Package Information */}
      <div className="bg-gray-50 rounded-lg p-3 mb-4">
        <div className="flex items-center gap-2 mb-2">
          <Package className="w-4 h-4 text-gray-600" />
          <span className="font-medium text-sm">Package Details</span>
        </div>
        <p className="text-sm text-gray-700 mb-2">{delivery.packageDetails.description}</p>
        <div className="flex items-center gap-4 text-xs text-gray-600">
          <span>Size: {delivery.packageDetails.size}</span>
          {delivery.packageDetails.fragile && (
            <span className="text-orange-600 font-medium">⚠️ Fragile</span>
          )}
          {delivery.packageDetails.value && (
            <span>Value: ${delivery.packageDetails.value}</span>
          )}
        </div>
      </div>

      {/* Courier Information */}
      {showCourierInfo && delivery.courierId && (
        <div className="bg-blue-50 rounded-lg p-3 mb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="font-medium text-sm">Courier Assigned</p>
                <p className="text-xs text-gray-600">ID: {delivery.courierId.slice(-6)}</p>
              </div>
            </div>
            <RatingStars rating={4.8} size="sm" variant="static" />
          </div>
        </div>
      )}

      {/* Payment Information */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <DollarSign className="w-4 h-4 text-gray-600" />
          <span className="font-semibold text-lg">
            {delivery.paymentAmount} {delivery.paymentToken}
          </span>
        </div>
        {delivery.estimatedDeliveryTime && (
          <div className="flex items-center gap-1 text-sm text-gray-600">
            <Clock className="w-4 h-4" />
            <span>
              ETA: {formatDistanceToNow(new Date(delivery.estimatedDeliveryTime))}
            </span>
          </div>
        )}
      </div>

      {/* Special Instructions */}
      {delivery.specialInstructions && (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-3 mb-4">
          <p className="text-sm text-yellow-800">
            <strong>Special Instructions:</strong> {delivery.specialInstructions}
          </p>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex justify-end">
        {getActionButtons()}
      </div>

      {/* Progress Indicator for Active Deliveries */}
      {(delivery.status === 'accepted' || delivery.status === 'picked_up' || delivery.status === 'in_transit') && (
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="flex items-center justify-between text-xs text-gray-600 mb-2">
            <span>Accepted</span>
            <span>Picked Up</span>
            <span>In Transit</span>
            <span>Delivered</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{
                width: delivery.status === 'accepted' ? '25%' : 
                       delivery.status === 'picked_up' ? '50%' : 
                       delivery.status === 'in_transit' ? '75%' : '100%'
              }}
            ></div>
          </div>
        </div>
      )}
    </Card>
  );
}
