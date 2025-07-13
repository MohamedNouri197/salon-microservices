package com.salon.salon.controller;

import com.salon.salon.entity.Salon;
import com.salon.salon.service.SalonService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

import java.util.List;

@RestController
@RequestMapping("/salons")
@CrossOrigin(origins = "*")
public class SalonController {
    
    @Autowired
    private SalonService salonService;
    
    @GetMapping
    public List<Salon> getAllSalons() {
        return salonService.getAllSalons();
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Salon> getSalonById(@PathVariable Long id) {
        Salon salon = salonService.getSalonById(id);
        return salon != null ? ResponseEntity.ok(salon) : ResponseEntity.notFound().build();
    }
    
    @PostMapping
    public Salon createSalon(@Valid @RequestBody Salon salon) {
        return salonService.createSalon(salon);
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<Salon> updateSalon(@PathVariable Long id, @Valid @RequestBody Salon salon) {
        Salon updatedSalon = salonService.updateSalon(id, salon);
        return updatedSalon != null ? ResponseEntity.ok(updatedSalon) : ResponseEntity.notFound().build();
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSalon(@PathVariable Long id) {
        boolean deleted = salonService.deleteSalon(id);
        return deleted ? ResponseEntity.ok().build() : ResponseEntity.notFound().build();
    }
    
    @GetMapping("/{id}/services")
    public ResponseEntity<List<com.salon.salon.entity.Service>> getSalonServices(@PathVariable Long id) {
        List<com.salon.salon.entity.Service> services = salonService.getSalonServices(id);
        return ResponseEntity.ok(services);
    }
    
    @GetMapping("/{id}/employees")
    public ResponseEntity<List<com.salon.salon.entity.Employee>> getSalonEmployees(@PathVariable Long id) {
        List<com.salon.salon.entity.Employee> employees = salonService.getSalonEmployees(id);
        return ResponseEntity.ok(employees);
    }
}
