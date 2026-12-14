

package com.complaint.controller;

import com.complaint.entity.Complaint;
import com.complaint.service.ComplaintService;

import jakarta.servlet.http.HttpSession;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/complaints")
@CrossOrigin(origins = "*")
public class ComplaintController {

    private final ComplaintService complaintService;

    public ComplaintController(ComplaintService complaintService) {
        this.complaintService = complaintService;
    }

    // Submit complaint
    @PostMapping("/submit/{userId}")
    public ResponseEntity<?> submitComplaint(
            @PathVariable Long userId,
            @RequestBody Complaint complaint,
            HttpSession session) {

        Long loggedInUserId =
                (Long) session.getAttribute("userId");

        String role =
                (String) session.getAttribute("userRole");

        if (loggedInUserId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Please login first!"));
        }

        if (!"USER".equals(role) ||
                !loggedInUserId.equals(userId)) {

            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Access denied!"));
        }

        Complaint savedComplaint =
                complaintService.submitComplaint(
                        loggedInUserId, complaint);

        return ResponseEntity.ok(savedComplaint);
    }

    // View user's complaints
    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getUserComplaints(
            @PathVariable Long userId,
            HttpSession session) {

        Long loggedInUserId =
                (Long) session.getAttribute("userId");

        String role =
                (String) session.getAttribute("userRole");

        if (loggedInUserId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Please login first!"));
        }

        if (!"USER".equals(role) ||
                !loggedInUserId.equals(userId)) {

            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("message", "Access denied!"));
        }

        List<Complaint> complaints =
                complaintService.getUserComplaints(loggedInUserId);

        return ResponseEntity.ok(complaints);
    }
}
