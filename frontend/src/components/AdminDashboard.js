import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';

const AdminDashboard = ({ user, onLogout }) => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [projectGroups, setProjectGroups] = useState([]);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [groupsLoading, setGroupsLoading] = useState(false);
  const [studentsCount, setStudentsCount] = useState(null);
  const [page, setPage] = useState(0);
  const [pageSize] = useState(10);
  const [hasMore, setHasMore] = useState(true);
  const [isSigningOut, setIsSigningOut] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const init = async () => {
      await fetchProjects({ page: 0, reset: true, signal: controller.signal });
      await fetchStudentCount({ signal: controller.signal });
    };
    init();
    return () => controller.abort();
  }, []);

  const fetchProjects = useCallback(async ({ page: pageToLoad, reset = false, signal } = {}) => {
    const currentPage = typeof pageToLoad === 'number' ? pageToLoad : page;
    try {
      if (reset) setProjectsLoading(true);
      const from = currentPage * pageSize;
      const to = from + pageSize - 1;
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .order('created_at', { ascending: false })
        .range(from, to);
      if (signal?.aborted) return;
      if (error) {
        console.error('Error fetching projects:', error);
        return;
      }
      if (reset) {
        setProjects(data || []);
        setPage(0);
      } else {
        setProjects(prev => [...prev, ...(data || [])]);
      }
      setHasMore((data || []).length === pageSize);
    } catch (error) {
      if (error?.name !== 'AbortError') console.error('Error:', error);
    } finally {
      setProjectsLoading(false);
    }
  }, [page, pageSize]);

  const fetchStudentCount = useCallback(async ({ signal } = {}) => {
    try {
      const { count, error } = await supabase
        .from('students')
        .select('*', { count: 'exact', head: true });
      if (signal?.aborted) return;
      if (error) {
        console.error('Error fetching students count:', error);
        return;
      }
      setStudentsCount(typeof count === 'number' ? count : 0);
    } catch (error) {
      if (error?.name !== 'AbortError') console.error('Error:', error);
    }
  }, []);

  const fetchProjectGroups = useCallback(async (projectId) => {
    setGroupsLoading(true);
    try {
      const { data, error } = await supabase
        .from('project_allocations')
        .select(`
          *,
          groups (*),
          projects (project_name)
        `)
        .eq('project_id', projectId)
        .eq('status', 'active');

      if (error) {
        console.error('Error fetching project groups:', error);
      } else {
        setProjectGroups(data || []);
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setGroupsLoading(false);
    }
  }, []);

  const handleProjectClick = (project) => {
    setSelectedProject(project);
    setProjectGroups([]);
    fetchProjectGroups(project.id);
  };

  const handleBackToProjects = () => {
    setSelectedProject(null);
    setProjectGroups([]);
  };

  useEffect(() => {
    const id = setTimeout(() => setDebouncedSearchTerm(searchInput.trim().toLowerCase()), 300);
    return () => clearTimeout(id);
  }, [searchInput]);

  const filteredProjects = useMemo(() => {
    const term = debouncedSearchTerm;
    if (!term) return projects;
    return projects.filter(project => (project?.project_name || '').toLowerCase().includes(term));
  }, [projects, debouncedSearchTerm]);

  const handleManageUsers = () => {
    alert('User management system coming soon!');
  };

  const handleCreateProject = () => {
    navigate('/admin/create-project');
  };

  const handleViewReports = () => {
    alert('Reporting system coming soon!');
  };

  const handleSettings = () => {
    alert('System settings coming soon!');
  };

  const handleRunAllocation = async () => {
    try {
      const { error } = await supabase.rpc('run_allocation');
      if (error) {
        console.error('Allocation RPC error:', error);
        alert('Failed to run allocation.');
      } else {
        alert('Allocation started successfully.');
        if (selectedProject) fetchProjectGroups(selectedProject.id);
      }
    } catch (e) {
      console.error('RPC exception:', e);
      alert('Unexpected error running allocation.');
    }
  };

  const handleLogout = async () => {
    try {
      setIsSigningOut(true);
      await supabase.auth.signOut();
    } catch (e) {
      console.error('Error signing out:', e);
    } finally {
      setIsSigningOut(false);
      onLogout();
    }
  };

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: '#ffffff',
      padding: '0'
    }}>
      {/* Header */}
      <div style={{
        background: '#424242',
        borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        padding: '20px 0',
        marginBottom: '0'
      }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '0 24px' }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div>
              <h1 style={{ 
                fontSize: '28px', 
                margin: '0', 
                color: '#ffffff',
                fontWeight: '600'
              }}>
                The University of Sydney
              </h1>
            </div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '16px'
            }}>
              <div style={{
                padding: '8px 16px',
                background: 'rgba(220, 53, 69, 0.1)',
                border: '1px solid rgba(220, 53, 69, 0.3)',
                borderRadius: '0',
                color: '#dc3545',
                fontSize: '14px',
                fontWeight: '600'
              }}>
                Admin Account
              </div>
              <button 
                onClick={handleLogout}
                className="btn btn-danger"
                type="button"
                aria-label="Logout"
                style={{ 
                  padding: '8px 16px', 
                  fontSize: '14px',
                  backgroundColor: '#db4b2f',
                  borderColor: '#db4b2f',
                  color: '#ffffff'
                }}
              >
                {isSigningOut ? 'Signing out…' : 'Logout'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '16px' }}>
        {/* Page Title Section */}
        <div style={{ 
          marginBottom: '20px',
          textAlign: 'left'
        }}>
          <h1 style={{ 
            fontSize: '28px', 
            margin: '0 0 4px 0', 
            color: '#424242',
            fontWeight: '600'
          }}>
            Admin Dashboard
          </h1>
          <p style={{ 
            margin: '0', 
            color: '#666666',
            fontSize: '16px'
          }}>
            Welcome back, {user?.user_metadata?.username || 'Administrator'}
          </p>
        </div>

        {/* Two Column Layout - Dashboard Elements and Projects Side by Side */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '16px',
          height: 'calc(100vh - 220px)'
        }}>
          {/* Left Side - All Dashboard Elements */}
          <div style={{ overflowY: 'auto', maxHeight: '100%' }}>
            {/* Quick Stats Row - Only 2 cards now */}
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(2, 1fr)', 
              gap: '16px', 
              marginBottom: '20px' 
            }}>
              <div style={{
                border: '2px solid #e0e0e0',
                borderRadius: '4px',
                overflow: 'hidden'
              }}>
                <div style={{
                  background: '#424242',
                  padding: '12px 16px',
                  borderBottom: '2px solid #e0e0e0'
                }}>
                  <h3 style={{ margin: '0', color: '#ffffff', fontSize: '14px', fontWeight: '600' }}>Total Projects</h3>
                </div>
                <div style={{
                  background: '#ffffff',
                  padding: '16px'
                }}>
                  <p style={{ margin: '0', color: '#000000', fontSize: '13px' }}>{projects.length} Active</p>
                </div>
              </div>
              
              <div style={{
                border: '2px solid #e0e0e0',
                borderRadius: '4px',
                overflow: 'hidden'
              }}>
                <div style={{
                  background: '#424242',
                  padding: '12px 16px',
                  borderBottom: '2px solid #e0e0e0'
                }}>
                  <h3 style={{ margin: '0', color: '#ffffff', fontSize: '14px', fontWeight: '600' }}>Total Students</h3>
                </div>
                <div style={{
                  background: '#ffffff',
                  padding: '16px'
                }}>
                  <p style={{ margin: '0', color: '#000000', fontSize: '13px' }}>{studentsCount === null ? '—' : studentsCount} Enrolled</p>
                </div>
              </div>
            </div>

            {/* Main Action Cards - 2x2 Grid */}
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(2, 1fr)', 
              gap: '16px',
              marginBottom: '20px'
            }}>
              {/* Create Project Card */}
              <div style={{
                border: '2px solid #e0e0e0',
                borderRadius: '4px',
                overflow: 'hidden',
                transition: 'all 0.2s ease',
                cursor: 'pointer',
                minHeight: '120px'
              }} onClick={handleCreateProject}>
                <div style={{
                  background: '#424242',
                  padding: '12px 16px',
                  borderBottom: '2px solid #e0e0e0'
                }}>
                  <h3 style={{ 
                    margin: '0', 
                    color: '#ffffff', 
                    fontSize: '16px',
                    fontWeight: '600'
                  }}>
                    Create New Project
                  </h3>
                </div>
                <div style={{
                  background: '#ffffff',
                  padding: '16px'
                }}>
                  <p style={{ 
                    margin: '0 0 12px 0', 
                    color: '#000000',
                    fontSize: '12px',
                    lineHeight: '1.4'
                  }}>
                    Add new projects to the allocation system. Define project requirements, skills needed, and capacity limits.
                  </p>
                  <div style={{
                    padding: '6px 10px',
                    background: '#db4b2f',
                    border: '1px solid #db4b2f',
                    borderRadius: '4px',
                    color: '#ffffff',
                    fontSize: '11px',
                    fontWeight: '600',
                    display: 'inline-block'
                  }}>
                    Create Project
                  </div>
                </div>
              </div>

              {/* Manage Users Card */}
              <div style={{
                border: '2px solid #e0e0e0',
                borderRadius: '4px',
                overflow: 'hidden',
                transition: 'all 0.2s ease',
                cursor: 'pointer',
                minHeight: '120px'
              }} onClick={handleManageUsers}>
                <div style={{
                  background: '#424242',
                  padding: '12px 16px',
                  borderBottom: '2px solid #e0e0e0'
                }}>
                  <h3 style={{ 
                    margin: '0', 
                    color: '#ffffff', 
                    fontSize: '16px',
                    fontWeight: '600'
                  }}>
                    Manage Users
                  </h3>
                </div>
                <div style={{
                  background: '#ffffff',
                  padding: '16px'
                }}>
                  <p style={{ 
                    margin: '0 0 12px 0', 
                    color: '#000000',
                    fontSize: '12px',
                    lineHeight: '1.4'
                  }}>
                    Manage student accounts, view profiles, and handle user administration tasks across the system.
                  </p>
                  <div style={{
                    padding: '6px 10px',
                    background: '#db4b2f',
                    border: '1px solid #db4b2f',
                    borderRadius: '4px',
                    color: '#ffffff',
                    fontSize: '11px',
                    fontWeight: '600',
                    display: 'inline-block'
                  }}>
                    Manage Users
                  </div>
                </div>
              </div>

              {/* System Reports Card */}
              <div style={{
                border: '2px solid #e0e0e0',
                borderRadius: '4px',
                overflow: 'hidden',
                transition: 'all 0.2s ease',
                cursor: 'pointer',
                minHeight: '140px'
              }} onClick={handleViewReports}>
                <div style={{
                  background: '#424242',
                  padding: '12px 16px',
                  borderBottom: '2px solid #e0e0e0'
                }}>
                  <h3 style={{ 
                    margin: '0', 
                    color: '#ffffff', 
                    fontSize: '16px',
                    fontWeight: '600'
                  }}>
                    System Reports
                  </h3>
                </div>
                <div style={{
                  background: '#ffffff',
                  padding: '16px'
                }}>
                  <p style={{ 
                    margin: '0 0 12px 0', 
                    color: '#000000',
                    fontSize: '12px',
                    lineHeight: '1.4'
                  }}>
                    Generate comprehensive reports on project allocations, student preferences, and system analytics.
                  </p>
                  <div style={{
                    padding: '6px 10px',
                    background: '#db4b2f',
                    border: '1px solid #db4b2f',
                    borderRadius: '4px',
                    color: '#ffffff',
                    fontSize: '11px',
                    fontWeight: '600',
                    display: 'inline-block'
                  }}>
                    View Reports
                  </div>
                </div>
              </div>

              {/* System Settings Card */}
              <div style={{
                border: '2px solid #e0e0e0',
                borderRadius: '4px',
                overflow: 'hidden',
                transition: 'all 0.2s ease',
                cursor: 'pointer',
                minHeight: '140px'
              }} onClick={handleSettings}>
                <div style={{
                  background: '#424242',
                  padding: '12px 16px',
                  borderBottom: '2px solid #e0e0e0'
                }}>
                  <h3 style={{ 
                    margin: '0', 
                    color: '#ffffff', 
                    fontSize: '16px',
                    fontWeight: '600'
                  }}>
                    System Settings
                  </h3>
                </div>
                <div style={{
                  background: '#ffffff',
                  padding: '16px'
                }}>
                  <p style={{ 
                    margin: '0 0 12px 0', 
                    color: '#000000',
                    fontSize: '12px',
                    lineHeight: '1.4'
                  }}>
                    Configure system parameters, manage allocation algorithms, and adjust administrative settings.
                  </p>
                  <div style={{
                    padding: '6px 10px',
                    background: '#db4b2f',
                    border: '1px solid #db4b2f',
                    borderRadius: '4px',
                    color: '#ffffff',
                    fontSize: '11px',
                    fontWeight: '600',
                    display: 'inline-block'
                  }}>
                    Configure Settings
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Activity Section */}
            <div style={{
              border: '2px solid #e0e0e0',
              borderRadius: '4px',
              overflow: 'hidden',
              marginBottom: '20px'
            }}>
              <div style={{
                background: '#424242',
                padding: '12px 16px',
                borderBottom: '2px solid #e0e0e0'
              }}>
                <h3 style={{ 
                  margin: '0', 
                  color: '#ffffff', 
                  fontSize: '16px',
                  fontWeight: '600'
                }}>
                  Recent System Activity
                </h3>
              </div>
              <div style={{
                background: '#ffffff',
                padding: '16px',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                gap: '12px'
              }}>
                <div style={{
                  padding: '12px',
                  background: '#f8f9fa',
                  border: '1px solid #e0e0e0',
                  borderRadius: '4px'
                }}>
                  <div style={{ fontSize: '12px', color: '#666666', marginBottom: '4px' }}>New Project Created</div>
                  <div style={{ fontSize: '14px', color: '#000000' }}>2 hours ago</div>
                </div>
                <div style={{
                  padding: '12px',
                  background: '#f8f9fa',
                  border: '1px solid #e0e0e0',
                  borderRadius: '4px'
                }}>
                  <div style={{ fontSize: '12px', color: '#666666', marginBottom: '4px' }}>Student Registration</div>
                  <div style={{ fontSize: '14px', color: '#000000' }}>5 new students</div>
                </div>
                <div style={{
                  padding: '12px',
                  background: '#f8f9fa',
                  border: '1px solid #e0e0e0',
                  borderRadius: '4px'
                }}>
                  <div style={{ fontSize: '12px', color: '#666666', marginBottom: '4px' }}>Allocation Completed</div>
                  <div style={{ fontSize: '14px', color: '#000000' }}>3 groups assigned</div>
                </div>
              </div>
            </div>

            {/* Quick Actions Section */}
            <div style={{
              border: '2px solid #e0e0e0',
              borderRadius: '4px',
              overflow: 'hidden'
            }}>
              <div style={{
                background: '#424242',
                padding: '12px 16px',
                borderBottom: '2px solid #e0e0e0'
              }}>
                <h3 style={{ 
                  margin: '0', 
                  color: '#ffffff', 
                  fontSize: '16px',
                  fontWeight: '600'
                }}>
                  Quick Actions
                </h3>
              </div>
              <div style={{
                background: '#ffffff',
                padding: '16px',
                display: 'flex',
                gap: '8px',
                flexWrap: 'wrap'
              }}>
                <button 
                  className="btn btn-primary"
                  type="button"
                  onClick={handleRunAllocation}
                  style={{ 
                    padding: '8px 12px', 
                    fontSize: '12px', 
                    textAlign: 'center',
                    backgroundColor: '#db4b2f',
                    borderColor: '#db4b2f',
                    color: '#ffffff'
                  }}
                >
                  Run Allocation Algorithm
                </button>
                <button 
                  className="btn btn-info"
                  style={{ 
                    padding: '8px 12px', 
                    fontSize: '12px', 
                    textAlign: 'center',
                    backgroundColor: '#db4b2f',
                    borderColor: '#db4b2f',
                    color: '#ffffff'
                  }}
                >
                  Export Data
                </button>
                <button 
                  className="btn btn-success"
                  style={{ 
                    padding: '8px 12px', 
                    fontSize: '12px', 
                    textAlign: 'center',
                    backgroundColor: '#db4b2f',
                    borderColor: '#db4b2f',
                    color: '#ffffff'
                  }}
                >
                  Backup System
                </button>
                <button 
                  className="btn btn-warning"
                  style={{ 
                    padding: '8px 12px', 
                    fontSize: '12px', 
                    textAlign: 'center',
                    backgroundColor: '#db4b2f',
                    borderColor: '#db4b2f',
                    color: '#ffffff'
                  }}
                >
                  System Maintenance
                </button>
              </div>
            </div>
          </div>

          {/* Right Side - Projects Panel */}
          <div style={{
            border: '2px solid #e0e0e0',
            borderRadius: '4px',
            overflow: 'hidden',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            maxHeight: '100%'
          }}>
            <div style={{
              background: '#424242',
              padding: '12px 16px',
              borderBottom: '2px solid #e0e0e0',
              flexShrink: 0
            }}>
              <h2 style={{ 
                margin: '0', 
                color: '#ffffff', 
                fontSize: '20px',
                fontWeight: '600'
              }}>
                All Projects
              </h2>
            </div>
            <div style={{
              background: '#ffffff',
              padding: '16px',
              flex: 1,
              overflowY: 'auto',
              maxHeight: 'calc(100% - 60px)'
            }}>
              {!selectedProject ? (
                /* Projects List View */
                <div>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '16px'
                  }}>
                    <div style={{
                      padding: '6px 12px',
                      background: 'rgba(40, 167, 69, 0.1)',
                      border: '1px solid rgba(40, 167, 69, 0.3)',
                      borderRadius: '4px',
                      color: '#28a745',
                      fontSize: '12px',
                      fontWeight: '600'
                    }}>
                      {filteredProjects.length} Projects
                    </div>
                  </div>

                  {/* Search Bar */}
                  <div style={{ 
                    marginBottom: '16px'
                  }}>
                    <input
                      type="text"
                      placeholder="Search projects by name..."
                      value={searchInput}
                      onChange={(e) => setSearchInput(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '8px 12px',
                        fontSize: '14px',
                        background: '#ffffff',
                        border: '2px solid #e0e0e0',
                        borderRadius: '4px',
                        color: '#000000',
                        outline: 'none'
                      }}
                    />
                  </div>

                  {/* Projects List */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {projectsLoading ? (
                      <>
                        {[...Array(5)].map((_, i) => (
                          <div key={i} className="skeleton skeleton-item" style={{
                            border: '2px solid #e0e0e0',
                            borderRadius: '4px',
                            padding: '12px'
                          }} />
                        ))}
                      </>
                    ) : filteredProjects.length === 0 ? (
                      <div style={{ textAlign: 'center', color: '#666666', padding: '20px' }}>
                        {debouncedSearchTerm ? 'No projects found matching your search.' : 'No projects available.'}
                      </div>
                    ) : (
                      filteredProjects.map((project) => (
                        <button type="button"
                          key={project.id}
                          onClick={() => handleProjectClick(project)}
                          className="hoverable"
                          style={{
                            background: '#f8f9fa',
                            border: '2px solid #e0e0e0',
                            borderRadius: '4px',
                            padding: '12px',
                            cursor: 'pointer',
                            transition: 'all 0.2s ease',
                            minHeight: '60px',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between'
                          }}
                        >
                          <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'flex-start',
                            marginBottom: '6px'
                          }}>
                            <h3 style={{ 
                              margin: '0', 
                              color: '#000000', 
                              fontSize: '14px',
                              fontWeight: '600',
                              lineHeight: '1.3'
                            }}>
                              {project.project_name}
                            </h3>
                            <div style={{
                              padding: '3px 6px',
                              background: 'rgba(23, 162, 184, 0.2)',
                              border: '1px solid rgba(23, 162, 184, 0.4)',
                              borderRadius: '4px',
                              color: '#17a2b8',
                              fontSize: '10px',
                              fontWeight: '600',
                              whiteSpace: 'nowrap'
                            }}>
                              Capacity: {project.project_capacity}
                            </div>
                          </div>
                          
                          {/* Skills Row */}
                          <div style={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            gap: '4px',
                            marginTop: 'auto'
                          }}>
                            {(Array.isArray(project.skills) ? project.skills : (typeof project.skills === 'string' ? project.skills.split(',').map(s => s.trim()).filter(Boolean) : [])).slice(0, 3).map((skill, index) => (
                              <span
                                key={index}
                                style={{
                                  padding: '2px 4px',
                                  background: 'rgba(220, 53, 69, 0.2)',
                                  border: '1px solid rgba(220, 53, 69, 0.4)',
                                  borderRadius: '3px',
                                  color: '#dc3545',
                                  fontSize: '9px'
                                }}
                              >
                                {skill}
                              </span>
                            ))}
                            {((Array.isArray(project.skills) ? project.skills : (typeof project.skills === 'string' ? project.skills.split(',').map(s => s.trim()).filter(Boolean) : []))).length > 3 && (
                              <span style={{
                                padding: '2px 4px',
                                background: 'rgba(108, 117, 125, 0.2)',
                                border: '1px solid rgba(108, 117, 125, 0.4)',
                                borderRadius: '3px',
                                color: '#6c757d',
                                fontSize: '9px'
                              }}>
                                +{(Array.isArray(project.skills) ? project.skills : (typeof project.skills === 'string' ? project.skills.split(',').map(s => s.trim()).filter(Boolean) : [])).length - 3} more
                              </span>
                            )}
                          </div>
                        </button>
                      ))
                    )}
                    {hasMore && !projectsLoading && (
                      <div style={{ textAlign: 'center', marginTop: '8px' }}>
                        <button type="button" className="btn btn-primary" onClick={async () => {
                          const nextPage = page + 1;
                          await fetchProjects({ page: nextPage, reset: false });
                          setPage(nextPage);
                        }}>Load more</button>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                /* Project Groups View */
                <div>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '16px'
                  }}>
                    <h2 style={{ 
                      margin: '0', 
                      color: '#000000', 
                      fontSize: '20px',
                      fontWeight: '600'
                    }}>
                      Groups in {selectedProject.project_name}
                    </h2>
                    <button
                      onClick={handleBackToProjects}
                      style={{
                        padding: '6px 12px',
                        background: '#db4b2f',
                        border: '1px solid #db4b2f',
                        borderRadius: '4px',
                        color: '#ffffff',
                        fontSize: '12px',
                        cursor: 'pointer'
                      }}
                    >
                      ← Back to Projects
                    </button>
                  </div>

                  {/* Project Info */}
                  <div style={{
                    background: '#f8f9fa',
                    border: '2px solid #e0e0e0',
                    borderRadius: '4px',
                    padding: '16px',
                    marginBottom: '16px'
                  }}>
                    <h3 style={{ 
                      margin: '0 0 8px 0', 
                      color: '#000000', 
                      fontSize: '16px',
                      fontWeight: '600'
                    }}>
                      Project Details
                    </h3>
                    <p style={{ 
                      margin: '0 0 8px 0', 
                      color: '#666666',
                      fontSize: '12px',
                      lineHeight: '1.4'
                    }}>
                      {selectedProject.description}
                    </p>
                    <div style={{
                      display: 'flex',
                      gap: '12px',
                      alignItems: 'center'
                    }}>
                      <div style={{
                        padding: '3px 6px',
                        background: 'rgba(23, 162, 184, 0.2)',
                        border: '1px solid rgba(23, 162, 184, 0.4)',
                        borderRadius: '4px',
                        color: '#17a2b8',
                        fontSize: '11px',
                        fontWeight: '600'
                      }}>
                        Capacity: {selectedProject.project_capacity}
                      </div>
                      <div style={{
                        padding: '3px 6px',
                        background: 'rgba(40, 167, 69, 0.2)',
                        border: '1px solid rgba(40, 167, 69, 0.4)',
                        borderRadius: '4px',
                        color: '#28a745',
                        fontSize: '11px',
                        fontWeight: '600'
                      }}>
                        Groups: {projectGroups.length}
                      </div>
                    </div>
                  </div>

                  {/* Groups List */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {groupsLoading ? (
                      <>
                        {[...Array(3)].map((_, i) => (
                          <div key={i} className="skeleton skeleton-item" style={{
                            border: '2px solid #e0e0e0',
                            borderRadius: '4px',
                            padding: '16px'
                          }} />
                        ))}
                      </>
                    ) : projectGroups.length === 0 ? (
                      <div style={{ textAlign: 'center', color: '#666666', padding: '20px' }}>
                        No groups currently assigned to this project.
                      </div>
                    ) : (
                      projectGroups.map((allocation) => (
                        <div
                          key={allocation.id}
                          style={{
                            background: '#f8f9fa',
                            border: '2px solid #e0e0e0',
                            borderRadius: '4px',
                            padding: '16px'
                          }}
                        >
                          <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'flex-start',
                            marginBottom: '8px'
                          }}>
                            <h4 style={{ 
                              margin: '0', 
                              color: '#000000', 
                              fontSize: '14px',
                              fontWeight: '600'
                            }}>
                              {allocation.groups?.group_name || 'Unnamed Group'}
                            </h4>
                            <div style={{
                              padding: '3px 6px',
                              background: 'rgba(40, 167, 69, 0.2)',
                              border: '1px solid rgba(40, 167, 69, 0.4)',
                              borderRadius: '4px',
                              color: '#28a745',
                              fontSize: '11px',
                              fontWeight: '600'
                            }}>
                              Active
                            </div>
                          </div>
                          
                          {/* Students in Group */}
                          {Array.isArray(allocation?.groups?.students) && (
                            <div style={{ marginBottom: '8px' }}>
                              <div style={{ 
                                fontSize: '12px', 
                                color: '#666666', 
                                marginBottom: '6px' 
                              }}>
                                Students:
                              </div>
                              <div style={{
                                display: 'flex',
                                flexWrap: 'wrap',
                                gap: '6px'
                              }}>
                                {allocation.groups.students.map((student, index) => (
                                  <span
                                    key={index}
                                    style={{
                                      padding: '3px 6px',
                                      background: 'rgba(255, 193, 7, 0.2)',
                                      border: '1px solid rgba(255, 193, 7, 0.4)',
                                      borderRadius: '4px',
                                      color: '#ffc107',
                                      fontSize: '11px'
                                    }}
                                  >
                                    {(student && (student.name || student.unikey)) || 'Unknown Student'}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Project Preferences */}
                          {Array.isArray(allocation?.groups?.project_preferences) && allocation.groups.project_preferences.length > 0 && (
                            <div>
                              <div style={{ 
                                fontSize: '12px', 
                                color: '#666666', 
                                marginBottom: '6px' 
                              }}>
                                Project Preferences:
                              </div>
                              <div style={{
                                display: 'flex',
                                flexWrap: 'wrap',
                                gap: '6px'
                              }}>
                                {allocation.groups.project_preferences.map((pref, index) => (
                                  <span
                                    key={index}
                                    style={{
                                      padding: '3px 6px',
                                      background: 'rgba(220, 53, 69, 0.2)',
                                      border: '1px solid rgba(220, 53, 69, 0.4)',
                                      borderRadius: '4px',
                                      color: '#dc3545',
                                      fontSize: '11px'
                                    }}
                                  >
                                    {pref}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;

