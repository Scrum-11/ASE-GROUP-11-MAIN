"use client";

import { useState, useEffect } from "react";
import './notifications.modules.css';
import Notification from "@/components/notification";
import { title } from "process";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { checkSessions } from "@/backend/authentication_authorisation/session";



const cookieStore = await cookies();
const token = cookieStore.get("sessionToken")?.value;

if (!token|| !(await checkSessions(token))) {
    redirect("/authentication/login");
}
interface NotificationData {
  NotificationID: number;
  RecieverID: number;
  ReportID: string | null;
  GroupID: number | null;
  Title: string;
  Content: string;
  Status: string;
  GeneratedDate: string;
}
type NotificationStatus ="PINNED"|"READ"|"UNREAD"

export default function Notifications() {
  const [notifications, setNotifications] = useState<NotificationData[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [showArchived,setShowArchived] = useState(false)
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
    finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    getNotifications()
  }, []);

  function displayNotificationTypeList(list: NotificationData[]) {
    return list.map(notification => 
      (
        <Notification key = {notification.NotificationID}NotificationId={notification.NotificationID} ReportID={notification.ReportID} GroupID = {notification.GroupID}Title={notification.Title} Content={notification.Content} Status={notification.Status} GeneratedDateString={notification.GeneratedDate} onStatusChange={getNotifications}/>)
    
    )
  }
  const pinnedNotis = notifications.filter(noti=>noti.Status =="PINNED")
  const unreadNotis = notifications.filter(noti=>noti.Status =="UNREAD")
  const readNotis = notifications.filter(noti=>noti.Status =="READ")
  return (
    <main className="py-3 w-100">
      <div className="Title">
        <h1>Notifications </h1>

      </div>
      <div className="notisHolder scrollbar">
        {loading && <p>Loading notifications...</p>}

        {error && <p>{error}</p>}

        {!loading && !error && notifications.length === 0 && (
          <p>No notifications found.</p>
        )}
        {!loading && !error && notifications.length > 0 && (
          <>
          {pinnedNotis.length>0&&(
              <>
              <h3>Pinned</h3>
              {displayNotificationTypeList(pinnedNotis)}
              </>
            
          )}
          {unreadNotis.length>0&&(
              <>
            
              {pinnedNotis.length>0&&(<h3>Inbox</h3>)}
              {displayNotificationTypeList(unreadNotis)}
              </>
         
          )}
          {unreadNotis.length===0&&pinnedNotis.length===0&&(<p>No new notifications found.</p>)}
          {readNotis.length>0&&(
            //archive
            <>
            <button className="viewbutton" onClick={()=>setShowArchived(!showArchived)}>{showArchived?"Hide":"Show"} Archive</button>
            
            {showArchived&&(
              displayNotificationTypeList(readNotis)
            )}
           
            </>
            
          )}

          </>
        )}



      </div>
    </main>
  );
}
