"use client"

import {useState} from "react";
import "@/app/globals.css";
import Link  from "next/link";

export default function MainCard({ title, text, buttontext, href}){
    return(
        <div className="card d-flex flex-column justify-content-between text-center p-4">
            <h4 className="card-title">{title}</h4>
            <p className="card-text" style={{ minHeight: "120px", textAlign:"center", fontSize:"20px"}}>{text}</p>
            <Link href={href} className="btn btn-primary px-5 w-100 mt-3"><strong>{buttontext}</strong></Link>
        </div>
    );
}