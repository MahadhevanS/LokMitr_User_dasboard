import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default markers in React Leaflet
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

L.Marker.prototype.options.icon = DefaultIcon;

// Create custom icons for different issue statuses
const createCustomIcon = (status: string) => {
  const colors = {
    pending: '#f59e0b',
    acknowledged: '#3b82f6',
    assigned: '#14b8a6',
    in_progress: '#8b5cf6',
    resolved: '#10b981',
    rejected: '#ef4444'
  };

  return L.divIcon({
    className: 'custom-marker',
    html: `
      <div style="
        background-color: ${colors[status as keyof typeof colors] || colors.pending};
        width: 20px;
        height: 20px;
        border-radius: 50%;
        border: 3px solid white;
        box-shadow: 0 2px 6px rgba(0,0,0,0.3);
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <div style="
          width: 8px;
          height: 8px;
          background-color: white;
          border-radius: 50%;
        "></div>
      </div>
    `,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });
};

interface Issue {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'acknowledged' | 'assigned' | 'in_progress' | 'resolved' | 'rejected';
  location_lat: number;
  location_long: number;
  address_text: string;
  created_at: string;
  votes_count?: number;
}

interface IssueMapProps {
  issues: Issue[];
  center?: [number, number];
  zoom?: number;
}

// Component to fit map bounds to show all issues
const FitBounds = ({ issues }: { issues: Issue[] }) => {
  const map = useMap();

  useEffect(() => {
    if (issues.length > 0) {
      const validIssues = issues.filter(issue => 
        issue.location_lat && issue.location_long
      );
      
      if (validIssues.length > 0) {
        const bounds = L.latLngBounds(
          validIssues.map(issue => [issue.location_lat, issue.location_long])
        );
        map.fitBounds(bounds, { padding: [20, 20], maxZoom: 15 });
      }
    }
  }, [issues, map]);

  return null;
};

export const IssueMap = ({ issues, center = [40.7128, -74.0060], zoom = 12 }: IssueMapProps) => {
  const mapRef = useRef<L.Map | null>(null);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getStatusLabel = (status: string) => {
    const labels = {
      pending: 'Pending',
      acknowledged: 'Acknowledged',
      assigned: 'Assigned',
      in_progress: 'In Progress',
      resolved: 'Resolved',
      rejected: 'Rejected'
    };
    return labels[status as keyof typeof labels] || status;
  };

  const getStatusColor = (status: string) => {
    const colors = {
      pending: 'text-warning',
      acknowledged: 'text-blue-600',
      assigned: 'text-accent',
      in_progress: 'text-purple-600', 
      resolved: 'text-success',
      rejected: 'text-destructive'
    };
    return colors[status as keyof typeof colors] || 'text-muted-foreground';
  };

  return (
    <div className="h-full w-full relative">
      <MapContainer
        center={center}
        zoom={zoom}
        className="h-full w-full rounded-lg"
        ref={mapRef}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        <FitBounds issues={issues} />
        
        {issues
          .filter(issue => issue.location_lat && issue.location_long)
          .map((issue) => (
            <Marker
              key={issue.id}
              position={[issue.location_lat, issue.location_long]}
              icon={createCustomIcon(issue.status)}
            >
              <Popup className="custom-popup" maxWidth={300}>
                <div className="p-2 space-y-3">
                  <div>
                    <h3 className="font-semibold text-lg text-foreground leading-tight">
                      {issue.title}
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      {issue.address_text}
                    </p>
                  </div>
                  
                  {issue.description && (
                    <p className="text-sm text-foreground leading-relaxed">
                      {issue.description.length > 100 
                        ? `${issue.description.slice(0, 100)}...` 
                        : issue.description}
                    </p>
                  )}
                  
                  <div className="flex items-center justify-between">
                    <span className={`text-sm font-medium ${getStatusColor(issue.status)}`}>
                      {getStatusLabel(issue.status)}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {formatDate(issue.created_at)}
                    </span>
                  </div>
                  
                  {issue.votes_count !== undefined && (
                    <div className="flex items-center gap-2 pt-2 border-t">
                      <span className="text-xs text-muted-foreground">Community Support:</span>
                      <span className={`text-sm font-medium ${
                        issue.votes_count > 0 
                          ? 'text-success' 
                          : issue.votes_count < 0 
                            ? 'text-destructive' 
                            : 'text-muted-foreground'
                      }`}>
                        {issue.votes_count > 0 ? '+' : ''}{issue.votes_count} votes
                      </span>
                    </div>
                  )}
                </div>
              </Popup>
            </Marker>
          ))
        }
      </MapContainer>
      
      {/* Map Legend */}
      <div className="absolute bottom-4 right-4 bg-white rounded-lg shadow-lg border p-3 space-y-2 z-[1000]">
        <h4 className="text-xs font-semibold text-foreground">Issue Status</h4>
        <div className="space-y-1">
          {[
            { status: 'pending', label: 'Pending', color: '#f59e0b' },
            { status: 'acknowledged', label: 'Acknowledged', color: '#3b82f6' },
            { status: 'in_progress', label: 'In Progress', color: '#8b5cf6' },
            { status: 'resolved', label: 'Resolved', color: '#10b981' },
          ].map(({ status, label, color }) => (
            <div key={status} className="flex items-center gap-2">
              <div 
                className="w-3 h-3 rounded-full border border-white shadow-sm"
                style={{ backgroundColor: color }}
              />
              <span className="text-xs text-muted-foreground">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};