/** How a timeline block shows in the editor. Visitors never see it. */
import React from 'react';

const Marker = ({ label, children }) => (
  <div className="juizi-timeline-marker">
    <p className="juizi-timeline-marker__label">{label}</p>
    {children}
  </div>
);

export default Marker;
