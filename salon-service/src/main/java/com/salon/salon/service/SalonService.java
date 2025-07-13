package com.salon.salon.service;

import com.salon.salon.entity.Employee;
import com.salon.salon.entity.Salon;
import com.salon.salon.entity.Service;
import com.salon.salon.repository.SalonRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class SalonService {
    
    @Autowired
    private SalonRepository salonRepository;
    
    public List<Salon> getAllSalons() {
        return salonRepository.findAll();
    }
    
    public Salon getSalonById(Long id) {
        return salonRepository.findById(id).orElse(null);
    }
    
    public Salon createSalon(Salon salon) {
        salon.setCreatedAt(LocalDateTime.now());
        salon.setUpdatedAt(LocalDateTime.now());
        return salonRepository.save(salon);
    }
    
    public Salon updateSalon(Long id, Salon salonDetails) {
        Salon salon = salonRepository.findById(id).orElse(null);
        if (salon != null) {
            salon.setName(salonDetails.getName());
            salon.setAddress(salonDetails.getAddress());
            salon.setPhone(salonDetails.getPhone());
            salon.setEmail(salonDetails.getEmail());
            salon.setDescription(salonDetails.getDescription());
            salon.setOpeningHours(salonDetails.getOpeningHours());
            salon.setUpdatedAt(LocalDateTime.now());
            return salonRepository.save(salon);
        }
        return null;
    }
    
    public boolean deleteSalon(Long id) {
        if (salonRepository.existsById(id)) {
            salonRepository.deleteById(id);
            return true;
        }
        return false;
    }
    
    public List<Service> getSalonServices(Long salonId) {
        Salon salon = salonRepository.findById(salonId).orElse(null);
        return salon != null ? salon.getServices() : List.of();
    }
    
    public List<Employee> getSalonEmployees(Long salonId) {
        Salon salon = salonRepository.findById(salonId).orElse(null);
        return salon != null ? salon.getEmployees() : List.of();
    }
}
