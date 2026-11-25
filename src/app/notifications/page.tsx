"use client";

import { useState } from "react";
import './notifications.modules.css';
import Notification from "@/components/notification";

export default function Notifications() {

  return (
    <main  className="py-3 w-100">
        <div className="Title">
            <h1>Notifications </h1>
           
        </div>
        <div className="notisHolder">
           <Notification NotificationId = "NT1" SupervisorId="SV1" ReportID="RP1" Title="Engagement Report" Content ={"Barry Scott, a student from Group 1 in the \"Systems Programming\" project has been flagged for concern regarding their engagement. A relevant report is attached for review"}
            Status=""GeneratedDate={new Date(2023, 3, 1,12,11,11)}  />
        </div>
    </main>
  );
}
