
package com.complaint.service;

import com.complaint.entity.Complaint;
import com.complaint.repository.ComplaintRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AdminService {

    private final ComplaintRepository complaintRepository;

    public AdminService(ComplaintRepository complaintRepository) {
        this.complaintRepository = complaintRepository;
    }

    // View all complaints
    public List<Complaint> getAllComplaints() {
        return complaintRepository.findAll();
    }


    // Update complaint status and admin remarks
    public Complaint updateComplaint(Long id, String status, String remarks) {

        Complaint complaint = complaintRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Complaint not found!"));

        // Update complaint status
        if (status != null && !status.isBlank()) {
            complaint.setStatus(status);
        }

        // Update admin remarks
        complaint.setAdminRemarks(remarks);

        return complaintRepository.save(complaint);
    }

}

