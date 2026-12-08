"use client";

import { useState, useEffect } from "react";
import './notifications.modules.css';
import Notification from "@/components/notification";

interface NotificationData{
    NotificationID :number;
    RecieverID :number;
    ReportID :string|null;
    Title :string;
    Content :string;
    Status :string;
    GeneratedDate :string;
}
export default function Notifications() {
  const [notifications, setNotifications] = useState<NotificationData[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  async function getNotifications() {
    try {
      const response = await fetch("/api/notifications");
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || "Failed to get notifications")
      }
        setNotifications(data.notifications)

    }
    catch (error) {
      setError(error instanceof Error ? error.message : "Failed to fetch notifications")
    }
    finally{
      setLoading(false);
    }
  }
  
  useEffect(() => {
    getNotifications()
  }, []);
  return (
    <main className="py-3 w-100">
      <div className="Title">
        <h1>Notifications </h1>

      </div>
      <div className="notisHolder">
        {loading && <p>Loading notifications...</p>}

        {error && <p>{error}</p>}

        {!loading &&!error &notifications.length===0 &&(
          <p>No notifications found.</p>
        )}
        
        <Notification NotificationId="NT1" SupervisorId="SV1" ReportID="RP1" Title="Engagement Report" Content={"Barry Scott, a student from Group 1 in the \"Systems Programming\" project has been flagged for concern regarding their engagement. A relevant report is attached for review"}
          Status="" GeneratedDate={new Date(2023, 3, 1, 12, 11, 11)} />
      </div>
    </main>
  );
}
