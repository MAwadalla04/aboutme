import React from 'react';

const Experience = ({ showHeader = true }) => {
  const experiences = [
    {
      title: 'Software Development & Automation Intern',
      company: 'New York City Emergency Management',
      location: 'Brooklyn, NY',
      date: 'June 2025 – Present',
      description: [
        'Built the websites and registration platform for the first and second annual NYCEM Disaster Law Symposiums, tracking about 500 registrants through the Zoom Events API.',
        'Automated reminders, follow-ups, and reporting for 63 objectives in the Office of the Chief Counsel.',
        'Built pipelines that processed legal documents ahead of a hard migration deadline. Failure meant missing the court date.',
        'Evaluated 8 vendors on security and integration fit. Recommended the architecture to Chief Counsel.'
      ]
    }
  ];

  return (
    <section id="experience">
      <div className="container">
        {showHeader && <h2 className="section-title"><span className="section-index">02 /</span> Experience</h2>}
        <div className="experience-timeline">
          {experiences.map((exp, index) => (
            <div key={index} className="experience-item">
              <div className="experience-header">
                <div>
                  {showHeader
                    ? <h3 className="experience-title">{exp.title}</h3>
                    : <h2 className="experience-title">{exp.title}</h2>}
                  <div className="experience-company">{exp.company}</div>
                  <div className="experience-location">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" viewBox="0 0 16 16">
                      <path d="M8 16s6-5.686 6-10A6 6 0 0 0 2 6c0 4.314 6 10 6 10zm0-7a3 3 0 1 1 0-6 3 3 0 0 1 0 6z"/>
                    </svg>
                    {exp.location}
                  </div>
                </div>
                <div className="experience-date">{exp.date}</div>
              </div>
              <div className="experience-description">
                {exp.description.map((desc, descIndex) => (
                  <p key={descIndex}>{desc}</p>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Experience;
