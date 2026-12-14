

package com.complaint.controller;

import com.complaint.entity.Complaint;
import com.complaint.service.AdminService;

import jakarta.servlet.http.HttpSession;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    // Check whether the logged-in user is ADMIN
    private boolean isAdmin(HttpSession session) {
        return "ADMIN".equals(session.getAttribute("userRole"));
    }

    // View all complaints
    @GetMapping("/complaints")
    public ResponseEntity<?> getAllComplaints(HttpSession session) {

        if (!isAdmin(session)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Access denied! Admin only."));
        }

        List<Complaint> complaints = adminService.getAllComplaints();

        return ResponseEntity.ok(complaints);
    }

    // Update complaint status
    @PutMapping("/complaints/{id}/status")
    public ResponseEntity<?> updateComplaint(
            @PathVariable Long id,
            @RequestBody Map<String, String> request,
            HttpSession session) {

        if (!isAdmin(session)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Access denied! Admin only."));
        }

        String status = request.get("status");
        String remarks = request.get("adminRemarks");

        Complaint complaint =
                adminService.updateComplaint(id, status, remarks);

        return ResponseEntity.ok(complaint);
    }
}
