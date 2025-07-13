package com.salon.salon.repository;

import com.salon.salon.entity.Salon;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SalonRepository extends JpaRepository<Salon, Long> {
    List<Salon> findByNameContainingIgnoreCase(String name);
    List<Salon> findByAddressContainingIgnoreCase(String address);
}
